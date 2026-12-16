# お知らせ文メーカーのコラム（毎日1本）

2026-12-10 ユーザー指示（案1「お知らせ文メーカーに毎日1本コラムを足す」）。定期タスク oshirase-column が毎朝8時に1本書く。
目的: Google に登録されるページを増やし、検索から来た人を文例ページ → BOOTH へ流す。

## 1回の流れ（dev/oshirase で）
0. 最初に `git pull --rebase origin main` で GitHub の最新を取り込む（2026-12-14 から別の場所でも更新することがある。年末年始の特集ページ docs/nenmatsu.html は gen.js の NENMATSU で作っている）
1. `column/` の今ある記事を見て、題材を重ねない
2. 題材を選ぶ: 町内会・PTA・賃貸管理・会社・お店のお知らせ文で、人が検索しそうな疑問（「〜の書き方」「〜はいつ出す」「〜の文例」）。季節に合うものを先に（12月なら年末年始・大掃除・忘年会、1月なら新年のあいさつ・総会の準備、3〜4月なら引き継ぎ・役員交代）
3. `column/YYYY-MM-DD-slug.txt` を書く。形は gen.js の「コラム」のコメントのとおり（slug/title/desc/date/docs/src、空行のあと本文）
   - 1,500字以上。いつ出すか・入れること・文例・よくある失敗、の形
   - ヘッダーに `answer:` を1行（タイトルの問いへの答えを2〜3文・100〜150字、結論を先に）。記事の頭に「この記事の答え」として出る
   - 本文の最後に `## よくある質問` と、`Q. 〜？` / `A. 〜。` の1行ずつの組を4つ（空行で区切る）。FAQPage の構造化データにもなる。答えは本文に書いたことだけで書く（ChatGPT などの AI から来る人を増やすため。2026-12-16）
   - BOOTH へのリンクには gen.js が自動で印（utm_source=oshirase）をつける
   - docs には、その題材に関係する文書の slug（tips/*.txt の1列目）を3〜6個
   - 法律・制度・数字に触れるときは、官公庁などのページを開いて確かめ、src に書く。確かめられないことは書かない
4. `node gen.js` → `git add -A && git commit && git push`（コミットの最後に Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>）
5. 200 が返るまで待って（until ループ）、IndexNow に送る: キーは indexnow_key.txt、urlList は col/・新しい記事・トップ。200 か 202 なら成功
6. うまくいった日は報告しない。エラーのときだけ通知し、Vault の Projects/oshirase.md に書く
