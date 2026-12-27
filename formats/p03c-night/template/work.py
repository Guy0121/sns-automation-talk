"""P03-C 深夜の人間観察：題名（日付）。★ひな形。台本はダミー（数字も本物ではない）。全部の行を書き換える"""
STYLE, FILM, VAR = "P03", "P03-queue", "C"
TITLE = "題名（端的な問い）"
PAUSE = {"e": .75}      # 行 e の前に足す間（「いいえ。」を読ませる）
# (id, 文, 一文ごとの演技の指示（英語）, 新しい場面か)。文を変えたら、下の events の語も必ず合わせる
LINES = [
 ("a", "目の前の異変に、十人のうち五人が、気づかなかった。", "flat shocking fact, short sentences", True),
 ("b", "廊下の映像。課題は、行き来する人を、数えること。", "neutral case description", True),
 ("c", "途中で、様子の違う一人が、横切っていく。", "stating evidence, no emotion", True),
 ("d", "見終わった人に尋ねる。何か、変わったことは。", "interrogation tone, pause before the question", False),
 ("e", "二十人のうち、十五人が、見落とした。", "clipped, stress the numbers", True),
 ("f", "目は、そこを見ていた。だが、注意は、使い切っていた。", "low, explaining the cause", True),
 ("g", "つまり答えは、人は、探している物しか見えないから。", "verdict, final", True),
 ("h", "では確認する。いま、画面の隅を通ったのは、何だ。", "quiet, direct question to the viewer", True)]


def events(T):
    """絵と音が共有する時刻。T.kw(行, 語)＝その語を言う瞬間、T.q()＝半拍に寄せる、T.cuts[i]＝場面の頭、T.beat＝1 拍"""
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw
    return dict(half=[q(kw("a", "五人")) + i * b / 4 for i in range(5)], card=q(kw("b", "課題")), tick=[q(c[1] + .4) + i * b for i in range(max(3, int((c[2] - c[1] - .8) / b)))], cross=[(kw("c", "様子") - .2, T.c1 + .3)], room=q(T.d - .12), answer=q(T.d1 + .12),
                count=[q(kw("e", "十五人")) + i * b / 8 for i in range(15)], gaze=[(c[4] + .1, q(kw("f", "見ていた")))], full=[(kw("f", "だが"), q(kw("f", "使い切って")))], verdict=q(kw("g", "探して")), ghost=[(kw("g", "人は") - .2, T.g1 + .3)], rewind=[(c[6], q(kw("h", "いま")))], reveal=q(T.h1 - .05))
