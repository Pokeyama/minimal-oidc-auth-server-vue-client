<template>
  <div style="padding:2rem;">
    <h1>Callback</h1>
    <p v-if="error">Error: {{ error }}</p>
    <p v-else-if="username">Hello, {{ username }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue';
import { jwtVerify, createRemoteJWKSet } from 'jose';

export default defineComponent({
  setup() {
    const username = ref<string>('');
    const error = ref<string>('');

    onMounted(async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const state = params.get('state');
      if (!code || state !== sessionStorage.getItem('oidc_state')) {
        error.value = 'Invalid state';
        return;
      }
      try {
        const res = await fetch('http://localhost:3000/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            grant_type: 'authorization_code',
            code,
            redirect_uri: `${window.location.origin}/callback`,
            client_id: 'my-client'
          })
        });
        const tok = await res.json();
        const jwks = createRemoteJWKSet(new URL('http://localhost:3000/jwks.json'));
        const { payload } = await jwtVerify(tok.id_token, jwks, {
          issuer: 'http://localhost:3000',
          audience: 'my-client'
        });
        if (payload.nonce !== sessionStorage.getItem('oidc_nonce')) {
          throw new Error('Invalid nonce');
        }
        username.value = payload.name as string;
      } catch (e: any) {
        error.value = e.message;
      }
    });

    return { username, error };
  }
});
</script>