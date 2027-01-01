"""R03-A 心理・哲学のビジュアルメタファー：嫉妬は、愛の証拠なのか？（2027-01-02 12:00、Claude Code）"""
STYLE, FILM, VAR = "R03", "R03-queue", "A"
TITLE = "嫉妬は、愛の証拠なのか？"
GATE = True      # 言葉の合間の息の音を下げる
CONF = dict(pace=5.3, gap=.3, maxpause=.36, tail=1.4)
# (id, 文, 一文ごとの演技, 新しい場面か)
LINES = [
 ("a", "疑う嫉妬の正体は、愛より、不安かもしれません。", "warm, close, stating a quiet truth, stress the word anxiety", True),
 ("b", "ある研究は、嫉妬を、二つに分けました。", "gentle, thoughtful", True),
 ("c", "ひとつは、何かが起きたときの嫉妬。", "plain, steady", True),
 ("d", "こちらは、相手への信頼と、結びついていました。", "soft, reassuring", True),
 ("e", "もうひとつは、何もないのに、疑う嫉妬。", "slowing, the last words cold and small", True),
 ("f", "結びつくのは、自信のなさと、置いていかれる不安。", "quiet, intimate, naming each one", True),
 ("g", "壁の怪物は、自分の手の影、かもしれません。", "a soft reveal, tender", True),
 ("h", "疑う前に、灯りを、自分に向けてみて。", "soft, hopeful, unresolved", True)]


def events(T):
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw
    return dict(wolf=q(kw("a", "不安")), split=q(kw("b", "二つ")), come=q(c[1] + .1), real=q(kw("c", "起きた")), trust=q(kw("d", "信頼")),
                empty=q(kw("e", "何も")), doubt=q(kw("e", "疑う")), low=q(kw("f", "自信")), left=q(kw("f", "不安")), opened=q(kw("g", "手の影")), turn=q(kw("h", "自分")))
