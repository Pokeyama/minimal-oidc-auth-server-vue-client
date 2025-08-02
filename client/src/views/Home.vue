<template>
  <div style="padding:2rem;">
    <h1>OIDC Client</h1>
    <button @click="login">Login with OIDC</button>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  setup() {
    const clientId = 'my-client';
    const redirectUri = `${window.location.origin}/callback`;
    const login = () => {
      const state = crypto.randomUUID();
      const nonce = crypto.randomUUID();
      sessionStorage.setItem('oidc_state', state);
      sessionStorage.setItem('oidc_nonce', nonce);
      const url = new URL('http://localhost:3000/authorize');
      url.searchParams.set('response_type', 'code');
      url.searchParams.set('client_id', clientId);
      url.searchParams.set('redirect_uri', redirectUri);
      url.searchParams.set('state', state);
      url.searchParams.set('nonce', nonce);
      window.location.href = url.toString();

    };
      console.log(redirectUri)

    return { login };
  }
});
</script>