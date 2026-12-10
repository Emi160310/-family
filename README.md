# クッキングアプリ

## ログイン・新規登録

ログイン画面の「新規登録」から、名前・メールアドレス・パスワードを入力します。登録後に一度だけ表示される復旧コードを控えてください。パスワードを忘れた場合は、ログイン画面の「パスワードを忘れた場合」から、登録メールアドレス・復旧コード・新しいパスワードを入力して再設定できます。ログイン状態はタブを閉じるまで保持されます。復旧コードが未発行の既存アカウントは、次回ログイン時にコードが表示されます。控えるまでは画面を離れないでください。

これはSupabaseなどのサーバーを使わないデモです。アカウントと復旧情報は現在のブラウザー内に保存され、別のブラウザーや端末とは共有されません。復旧コードを失くすとパスワードを再設定できません。復旧コード未発行の既存アカウントで、パスワードも忘れた場合はこの画面から復旧できません。パスワードと復旧コードは平文ではなくソルト付きハッシュで保存しますが、ブラウザー内だけの認証は本番サービス向けの安全な認証ではありません。公開サイトや大切な個人情報を扱うアプリには、メールで本人確認するサーバー認証を使用してください。

レシピ・お気に入り・リクエストもブラウザー内の`localStorage`に保存されるため、別の端末には同期されません。

## AWSへのデプロイ（CDK）

このプロトタイプは静的サイトとして、非公開のS3バケットとCloudFrontで配信します。CloudFrontのHTTPS URLをスマートフォンで開いてください。EC2は不要です。S3バケットを公開せずにHTTPSにするため、`crypto.subtle`を使うログイン画面も利用できます。

Node.jsとAWS CLIを用意し、AWS CLIで利用する認証情報を設定したうえで、プロジェクト内の`infra`ディレクトリから実行します。

```sh
cd infra
npm install
npx cdk bootstrap
npm run deploy
```

初回はCDK bootstrapが必要です。デプロイ完了後、CloudFormationの出力`SiteUrl`に表示されたURLをスマートフォンで開きます。CloudFrontの配信準備には数分かかる場合があります。

CDKデプロイ後、CloudFormationの出力`SiteBucketName`と`DistributionId`を使ってファイルをアップロードし、CloudFrontのキャッシュを更新します。次のコマンドの`BUCKET_NAME`と`DISTRIBUTION_ID`を出力値に置き換えてください。

```sh
aws s3 sync .. s3://BUCKET_NAME --delete \
  --exclude ".git/*" --exclude "infra/*" --exclude "node_modules/*" \
  --exclude "README.md" --exclude ".DS_Store"
aws cloudfront create-invalidation --distribution-id DISTRIBUTION_ID --paths "/*"
```

小規模な利用でもS3の保存容量・リクエスト、CloudFrontの通信量などに応じて料金が発生します。CDK bootstrap用のリソースも残ります。AWS Budgetsで通知を設定してください。`npm run destroy`でCloudFrontなどのスタックを削除できますが、S3バケットは誤削除防止のため保持されます。不要になった場合は、バケット内のファイルを削除してからバケット自体も削除してください。bootstrap用リソースは別途残ります。

この構成ではアプリ配信にLambdaを使いません。アカウント側でCloudFront、S3、CloudFormationなどが制限されている場合はデプロイに失敗することがあります。表示されたエラーを確認してから必要な権限や構成を調整してください。
