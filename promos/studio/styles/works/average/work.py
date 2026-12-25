"""P01-A 人間研究ラジオ：なぜ、自分だけは平均より上だと思うのか（2026-12-26）"""
STYLE, FILM, VAR = "P01", "P01-queue", "A"
TITLE = "なぜ、自分だけは平均より上だと思うのか"
# (id, 文, 演技)。scene=True の行から新しい場面（場面の頭は拍の頭）
LINES = [
 ("a", "あなたは、ご自分を、平均より上だと思っておいでです。", "bold opening statement, amused, straight to the listener", True),
 ("b", "ある調査で、運転の腕前を尋ねますと、九割を超える学生が、真ん中より上だと答えました。", "reporting a curious fact, stress the number", True),
 ("c", "はて。九割が上では、どうにも勘定が合いません。", "puzzled, comic doubt", True),
 ("d", "人が腕前を比べるとき、見ているのは、ご自分の出来ばかり。", "explaining, leaning in", True),
 ("e", "運転はできる。だから自分は上。皆さまもできることは、お忘れです。", "mock pride, then a dry aside", False),
 ("f", "その証拠に、難しい芸当を尋ねますと、今度は、自分は下だと申します。", "playful reveal, voice sinking at the end", True),
 ("g", "つまり答えは、自惚れというより、他人を勘定に入れ忘れるから。", "clear, conclusive, weighty", True),
 ("h", "お聴きのあなたは、ええ、もちろん、平均より上でございましょう。", "gentle irony, a smile in the voice", True)]
