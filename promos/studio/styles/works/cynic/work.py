"""P01-A 人間研究ラジオ：冷笑するほど、失うもの（2026-12-30 12:00、Claude Code）"""
STYLE, FILM, VAR = "P01", "P01-queue", "A"
TITLE = "冷笑するほど、失うもの"
CONF = dict(pace=6.8, tail=1.4)
# (id, 文, 一文ごとの演技, 新しい場面か)
LINES = [
 ("a", "鼻で笑うたびに、財布がやせる。そんな事件が起きました。", "urgent newsflash, straight-faced surprise, stress the first eight words", True),
 ("b", "被害者の口ぐせは、どうせ人は、自分の得でしか動かない。", "reporting a case, the quoted part in a dry scornful mumble", True),
 ("c", "賢そうですが、約二十万人の調べでは、能力テストは低め。", "starts impressed, then a crisp turn to the data", True),
 ("d", "追跡調査では、何年後かの収入も、伸びにくい。", "reporting calmly, adding weight", True),
 ("e", "はて。疑えば、損はしないはずでは。", "puzzled, comic doubt", True),
 ("f", "見立てでは、人に任せられず、守りで手一杯になる。", "explaining, leaning in", True),
 ("g", "ただし、油断ならない国では、収入の差は縮みます。", "honest aside, lighter", True),
 ("h", "つまり失うのは、組んで得るはずだった分。", "clear, conclusive, warm", True),
 ("i", "あなたが鼻で笑ったあの人、相棒かもしれません。", "gentle irony, a smile in the voice", True)]

SAY = {"f": "見立てでは、人に任せられず、守りでていっぱいになる。"}


def events(T):
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw
    puffs = [q(kw("a", "鼻で")), q(kw("a", "笑う")), q(kw("a", "財布")), q(kw("a", "やせる"))]      # 笑うたびに財布が縮む
    motto = q(kw("b", "どうせ")); coins = [q(kw("b", "自分の")) + i * b / 4 for i in range(5)]        # 見ている人の胸に硬貨
    judges = [q(kw("c", "賢そう")) + i * b / 4 for i in range(3)]; sheets = q(kw("c", "約二十万"))
    marks = [q(kw("c", "能力")) - b / 2 + i * b / 4 for i in range(6)]; low = q(kw("c", "低め"))
    years = [q(c[3] + .25) + i * b / 2 for i in range(4)]; flat = q(kw("d", "伸び"))
    wall = [q(kw("e", "疑えば")) + i * b / 4 for i in range(3)]; bounce = q(kw("e", "損は")); quest = q(kw("e", "はず"))
    come = q(kw("f", "人に")); turn = q(kw("f", "任せ")); busy = q(kw("f", "守り"))
    hands = q(kw("g", "油断")); shrink = q(kw("g", "縮み"))
    pair = q(kw("h", "組んで")); lost = q(kw("h", "得る")); ans = q(kw("h", "はず"))
    puff = q(kw("i", "鼻で")); partner = q(kw("i", "相棒"))
    return dict(puffs=puffs, motto=motto, coins=coins, walk=[(q(c[1] + .05) + i * .16, q(c[1] + .05) + i * .16 + .5) for i in range(5)],
                judges=judges, sheets=sheets, marks=marks, low=low, years=years, flat=flat, wall=wall, bounce=bounce, quest=quest,
                come=come, turn=turn, busy=busy, hands=hands, shrink=shrink, pair=pair, lost=lost, answer=ans, puff=puff, partner=partner,
                page=[(c[i] - .32, c[i] + .22) for i in (1, 3, 5, 7)], curl=[(c[i] - .16, c[i] + .36) for i in (2, 4, 6, 8)])
