```mermaid
sequenceDiagram
  participant U as User
  participant C as Vueフロント
  participant S as 認証サーバー
  participant R as Redis

  U->>C: 「ログイン」クリック
  C->>C: state, nonce を生成し sessionStorage に保存
  C->>S: GET /authorize?response_type=code&client_id=…&state=…&nonce=…
  S->>U: ログインフォームを返す
  U->>S: POST /authorize (username/password)
  alt 認証成功
    S->>R: 認可コード(code) と metadata を保存
    S->>C: リダイレクト(redirect_uri?code=…&state=…)
  else 認証失敗
    S-->>U: 401 エラー
  end
  C->>C: 返却された state を検証
  C->>S: POST /token (grant_type, code, client_id, client_secret, redirect_uri)
  S->>R: code の存在・redirect_uri 一致チェック
  alt code 有効
    S->>S: IDトークン生成
    S-->>C: { access_token, id_token, … }
  else code 無効
    S-->>C: { error: "invalid_grant" }
  end
  C->>S: GET /jwks.json で公開鍵取得
  C->>C: jose.jwtVerify() 呼び出し
  Note right of C: 署名検証
  Note right of C: iss/aud などクレーム検証
  Note right of C: payload.nonce === sessionStorage の nonce
  C->>C: payload.name (ユーザー名) を表示

```