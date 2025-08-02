# minimal-oidc-auth-server-vue-client

## プロジェクト概要

このリポジトリは、Hono + Redis + TypeScript で実装した最小限の OpenID Connect（OIDC）認可サーバーと、それを受け取る Vue 3 クライアントのサンプルです。認可コードフローを理解し、実装するためのハンズオン教材として利用できます。

## ディレクトリ構成

```
minimal-oidc-auth-server-vue-client/
├── server/       # 認可サーバー実装 (Hono, Redis)
│   ├── src/      # TypeScript ソース
│   ├── tsconfig.json
│   └── package.json
├── client/       # Vue 3 クライアント実装 (Vite)
│   ├── src/      # Vue コンポーネント・ルーター
│   ├── tsconfig.json
│   └── package.json
├── .gitignore    # Git 無視設定
└── README.md     # 本ドキュメント
```

## 前提条件

- Node.js v24 以上
- npm または yarn
- Docker（Redis 起動用）

## インストール

1. リポジトリをクローン
   ```bash
   git clone https://github.com/<your-org>/minimal-oidc-auth-server-vue-client.git
   cd minimal-oidc-auth-server-vue-client
   ```
2. Redis を Docker で起動
   ```bash
   docker-compose up -d redis
   ```
3. サーバー依存関係のインストール
   ```bash
   cd server
   npm install
   ```
4. クライアント依存関係のインストール
   ```bash
   cd ../client
   npm install
   ```

## 実行方法

### 認可サーバー

```bash
cd server
npm run dev
```

`http://localhost:3000` で認可サーバーが起動します。

### Vue クライアント

```bash
cd client
npm run dev
```

`http://localhost:5173` でクライアントが起動します。

## 認可コードフロー概要

1. クライアント画面の「Login」ボタンをクリックすると、認可サーバーの `/authorize` にリクエスト
2. サーバーでログインフォーム表示、認可コードを発行後クライアントの `/callback` にリダイレクト
3. クライアントで `/token` エンドポイントを呼び出し、ID トークン（JWT）を取得
4. `/jwks.json` で公開鍵を取得、JWT の署名とクレームを検証し、ユーザー名を表示

## 注意点

- パスワードはサンプル実装上 `password` 固定です。実運用ではハッシュ化など適切な認証手順を実装してください。
- `client_id` (`my-client`) はサンプル用の固定値です。
- `state`/`nonce` を利用し、CSRF やリプレイ攻撃を防止しています。

## 参考資料

- [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html)
- [OAuth 2.0 (RFC 6749)](https://tools.ietf.org/html/rfc6749)
- [Hono ドキュメント](https://hono.dev/docs/)

