"""R10-B 極限まで削いだコンセプトモーション：拍手は、なぜうつるのか（2026-12-27）"""
STYLE, FILM, VAR = "R10", "R10-queue", "B"
TITLE = "拍手は、なぜうつるのか"
SAY = {"b": "ひゃくななにんの学生に、発表を聞かせた。"}      # 「ひゃくしちにん」は「ひゃくしにん」に聞こえた
CONF = dict(style="intimate, soft and close to the mic, gently voiced so that every word is clear, never a hissing whisper", pace=5.0, gap=.45, maxpause=.5, breath=.55, tail=2.0)
LINES = [
 ("a", "拍手の長さは、出来ばえだけでは決まらない。", "close, quiet, stating a small secret", True),
 ("b", "百七人の学生に、発表を聞かせた。", "unhurried, plain", True),
 ("c", "終わると、ひとりが、手を打つ。", "soft, slowing on the last words", True),
 ("d", "打つ人が増えるほど、次のひとりも、打ちはじめる。", "gently building", True),
 ("e", "席の近さは、関係なかった。", "quiet surprise", False),
 ("f", "やめるときも、つられてやめる。", "fading, softer", True),
 ("g", "だから、同じくらい良い発表でも、長さはばらばら。", "calm, matter of fact", True),
 ("h", "拍手は、感想である前に、うつるもの。", "wondering, then settled", True),
 ("i", "次の拍手で、最初にやめるのは、だれだろう。", "almost only breath, a gentle question", True)]


def events(T):
    import math; b, c, q, kw = T.beat, T.cuts, T.q, T.kw; one = q(kw("c", "手を打つ"), 4); d0, d1 = T.d + .2, T.e1; f0, f1 = kw("f", "つられて") - .3, T.f1 + .55; N = 107; r = lambda i: .5 * math.log((i + .5) / (N - 1 - i + .5)) / math.log(2 * N - 1) + .5
    g0 = q(kw("g", "同じ")); lens = [1.0, .42, .74, .30, .88, .56]
    return dict(first=one, follow=[round(d0 + (d1 - d0) * r(i), 4) for i in range(N - 1)], near=q(kw("e", "席の")), curve=[(d0, d1)], stop=[round(f0 + (f1 - f0) * r(i), 4) for i in range(N)], stopcurve=[(f0, f1)],
                bar=[(g0 + .16 * i, g0 + .16 * i + 1.5 * lens[i]) for i in range(6)], pass_=q(kw("h", "うつる")), last=q(kw("i", "最初")), grid=c[1])
