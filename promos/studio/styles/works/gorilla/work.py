"""P03-C 深夜の人間観察：目の前のゴリラに、なぜ気づけないのか（2026-12-26）"""
STYLE, FILM, VAR = "P03", "P03-queue", "C"
TITLE = "目の前のゴリラに、なぜ気づけないのか"
PAUSE = {"e": .75}      # 「いいえ。」を読ませる間
LINES = [
 ("a", "目の前を、ゴリラが歩いた。およそ半分が、気づかなかった。", "flat shocking fact, short sentences", True),
 ("b", "映像の中で、白い服の人たちが、ボールを回している。課題は、パスの数を数えること。", "neutral case description", True),
 ("c", "途中で、着ぐるみのゴリラが現れ、胸を叩き、去っていく。", "stating evidence, no emotion", True),
 ("d", "見終わった人に尋ねる。何か、変わったことは。", "interrogation tone, pause before the question", False),
 ("e", "専門家も、例外ではない。肺の画像を調べる医師に、ゴリラの絵を混ぜた。", "colder, new evidence", True),
 ("f", "二十四人のうち、二十人が見落とした。", "clipped, stress the numbers", False),
 ("g", "目は、そこを見ていた。だが、注意は、別の仕事で使い切っていた。", "low, explaining the cause", True),
 ("h", "つまり答えは、人は、探している物しか見えないから。", "verdict, final", True),
 ("i", "では確認する。いま、画面の隅を歩いたのは、何だ。", "quiet, direct question to the viewer", True)]


def events(T):
    b = T.beat; c = T.cuts; half = T.q(T.kw("a", "およそ")); q = T.q(T.d - .12); pas = [T.q(c[1] + .35) + i * b * 1.5 for i in range(40)]; pas = [t for t in pas if t < T.c1 - .3 and not (T.kw("c", "ゴリラ") - .2 < t < T.kw("c", "去って") - .2)]
    enter, th, out = T.kw("c", "着ぐるみ") - .1, T.q(T.kw("c", "胸")), T.kw("c", "去って")
    return dict(half=[half + i * b / 4 for i in range(5)], card=T.q(T.kw("b", "課題")), throw=pas, enter=[(enter, th - .1)], thump=[th + i * b / 2 for i in range(max(3, int((out - th) / (b / 2))))], leave=[(out, T.c1 + .25)], room=q, answer=T.q(T.d1 + .12),
                gown=c[2 + 1], insert=T.q(T.kw("e", "ゴリラ")), count=[T.q(T.kw("f", "二十人")) + i * b / 8 for i in range(20)], gaze=[T.kw("g", "目は"), T.q(T.kw("g", "見ていた"))], full=[(T.kw("g", "だが"), T.q(T.kw("g", "使い切って")))], verdict=T.q(T.kw("h", "探して")), ghost=[(T.kw("h", "人は") - .2, T.h1 + .3)], rewind=[(c[6], T.q(T.kw("i", "いま")))], reveal=T.q(T.i1 - .05))
