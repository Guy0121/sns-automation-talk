"""A05-A 手描き 1 分図解（近所のお姉さん）：なぜ、三日坊主になるのか"""
STYLE, FILM, VAR = "A05", "A05-queue", "A"
TITLE = "なぜ、三日坊主になるのか"
CONF = dict(pace=6.3, gap=.28)
SAY = {"c": "早い人は十八日。遅い人は、にひゃくごじゅうよんにちかかる、計算でした。"}
LINES = [
 ("a", "三日坊主は、当たり前。習慣になるまで、真ん中の人で、六十六日。", "breezy, cheerful surprise", True),
 ("b", "毎日ひとつ、新しいことを、続けてもらった研究です。", "friendly, drawing while talking", True),
 ("c", "早い人は十八日。遅い人は、二百五十四日かかる、計算でした。", "playful contrast, then wow", False),
 ("d", "やるたびに、少しずつ、考えなくても、できるようになる。", "following the line with the pen", True),
 ("e", "つまり答えは、三日では、まだ体が覚えていないから。", "clear, reassuring answer", False),
 ("f", "しかも、一日さぼっても、ほとんど影響なし。", "delighted, sharing good news", True),
 ("g", "だから、次の日に、もう一回やれば大丈夫。", "encouraging", False),
 ("h", "コツは、朝ごはんのあと、みたいに、きっかけを決めること。", "handy tip, smiling", True)]


def events(T):
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw; a66 = q(kw("a", "六十六"))
    return dict(day3=[.12 + i * .16 for i in range(3)], atari=q(kw("a", "当たり前")), grid=[(q(kw("a", "習慣")), a66)], n66=a66, icon=[(c[1] + .15 + i * .5, c[1] + .55 + i * .5) for i in range(3)], line=[(T.c - .1, T.c + .5)], d18=q(kw("c", "十八")), d254=[(kw("c", "遅い"), q(kw("c", "二百")) + .2)], axis=[(c[2] + .1, c[2] + .6)], curve=[(kw("d", "少しずつ"), T.d1)],
                here=q(kw("e", "三日")), ans=q(kw("e", "まだ")), row=[q(T.f + .1, 4) + i * b / 4 for i in range(3)], miss=q(kw("f", "さぼって")), ok=q(kw("f", "ほとんど")), again=q(kw("g", "もう一回")), rest=[q(kw("g", "もう一回")) + (i + 1) * b / 4 for i in range(3)], toast=[(kw("h", "朝ごはん") - .1, kw("h", "朝ごはん") + .5)], link=[(kw("h", "みたいに"), kw("h", "きっかけ"))], cue=q(kw("h", "きっかけ")), last=q(T.h1 + .1))
