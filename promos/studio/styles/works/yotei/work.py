"""R04-A 素朴な落書きと乾いた笑い：なぜ、予定はいつも遅れるのか（2026-12-26 追加分）"""
STYLE, FILM, VAR = "R04", "R04-queue", "A"
TITLE = "なぜ、予定はいつも遅れるのか"
CONF = dict(pace=5.7, gap=.26)
PAUSE = {"f": .75, "h": .2, "i": .3}      # 「五十六日」のあと、「今回は別です」のあとの間
SAY = {"d": "何もかもうまくいかなくても、よんじゅうきゅうにち。"}      # 声への読み。漢字のままだと「しじゅうくにち」（法要）と読まれた
LINES = [
 ("a", "人の予定は、最悪の予想より、さらに遅れます。", "deadpan, needlessly firm", True),
 ("b", "大学生に、卒業論文が何日で終わるか、聞いた研究です。", "flat, reading a report", True),
 ("c", "予想は、三十四日。", "flat, confident for no reason", True),
 ("d", "何もかもうまくいかなくても、四十九日。", "flat, still confident", False),
 ("e", "実際は、五十六日。", "no emotion at all", True),
 ("f", "人は、うまく進む未来だけを、思い浮かべるからです。", "flat explanation", True),
 ("g", "前も遅れました。でも、今回は別だと思っています。", "flat admission, then flat certainty", True),
 ("h", "ちなみに、他人が遅れるのは、よく分かります。", "dry aside", True),
 ("i", "対策は、前にかかった日数を、そのまま書くこと。", "flat, practical", True),
 ("j", "わたしの大掃除は、一日で終わる予定です。", "flat, no doubt, no shame", True)]


def events(T):
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw; n = lambda a, z, s: [round(a + i * s, 4) for i in range(max(0, int((z - a) / s + .01)))]; e0, hit = c[3], q(kw("e", "五十六"))
    return dict(pop=q(kw("a", "最悪")), run=q(kw("a", "さらに")), ask=q(kw("b", "何日")), b34=q(kw("c", "三十四")), storm=[q(T.d), q(T.d) + b, q(T.d) + 2 * b], b49=q(kw("d", "四十九")), walk=n(e0 + .08, hit - .1, b / 2), stop=hit, pause=[(hit + .3, c[4])],
                dream=q(kw("f", "うまく")), slide=[(kw("f", "うまく"), T.f1)], bump=q(kw("f", "思い")), past=[q(T.g + .1, 4) + i * b / 2 for i in range(3)], betsu=q(kw("g", "今回")), point=q(kw("h", "他人")), known=q(kw("h", "よく")), write=[(q(kw("i", "前に")), q(kw("i", "日数")) + b)], stamp=q(kw("i", "そのまま")), pile=c[8], one=q(kw("j", "一日")), fall=q(T.j1 + .15))
