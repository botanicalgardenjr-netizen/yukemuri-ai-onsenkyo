# ゆけむりAI温泉郷

外部APIやインストールは不要です。`index.html` をブラウザで開くと遊べます。約8秒で1日進み、ブラウザのローカルストレージに自動保存されます。遊び方や最初からのやり直しは画面右上の「?」から開けます。

スタッフはそれぞれの仕事をし、疲れると自動で休憩します。休暇や改善案、年末年始の相談に答えたり、休業や仕入れを判断したりして、旅館を見守りましょう。休業中も維持費がかかります。

## GitHub Pages で公開する

`docs/index.html` は公開用の単一HTMLです。元の `index.html` と `yukemuri-single.html` はそのまま残しています。

1. このプロジェクトを GitHub リポジトリに push します。
2. GitHub のリポジトリで **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に設定します。
3. **Actions → Deploy GitHub Pages** を実行します（main または master に push した場合は自動実行）。デプロイ成功後、Pages の URL が表示されます。

セーブデータは Safari のローカルストレージに保存されます。同じURL・同じブラウザで再訪すると続きから遊べます。ブラウザのデータ削除やプライベートブラウズなどで消えることがあります。
