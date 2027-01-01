"""P02-A. A paper alarm goes off in the compliment giver's head."""

STYLE, FILM, VAR = "P02", "P02-queue", "A"
TITLE = "褒めたら、気まずいのは誰？"
CONF = {"pace": 7.35}
SAY = {"a": "ほめるとめいわく、とおもいすぎ。"}

LINES = [
    ("a", "褒めると迷惑、と思いすぎ。", "brisk news hook, clear from the first syllable", True),
    ("b", "その帽子、いいですね。そう言うだけで、頭の中では、気まずさ警報が鳴り響きます。", "deadpan, an ordinary compliment and a small dramatic turn", True),
    ("c", "実験では、褒め言葉を伝える前に、相手がどう感じるかを予想してもらいました。", "concise news delivery", True),
    ("d", "伝えたあと、言われた側にも、実際にどう感じたかを聞きました。", "plain and flowing", True),
    ("e", "言う側は、相手のうれしさを小さく、気まずさを大きく見積もっていました。", "clear on both parts, no long pause", False),
    ("f", "このずれは、言う本人の不安と関係していました。第三者の予想は、正確でした。", "brisk but clear", True),
    ("g", "警報が鳴っていたのは、言おうとする人の頭の中でした。", "quiet factual turn", True),
    ("h", "速報です。帽子は、無事でした。", "very dry, like the end of a news bulletin", True),
]


def events(T):
    return dict(
        alarm=T.kw("a", "迷惑"),
        hat=T.kw("b", "帽子"),
        siren=T.b1 + .16,
        dial=T.kw("c", "予想"),
        answer=T.kw("d", "実際"),
        split=T.kw("e", "うれしさ"),
        third=T.kw("f", "第三者"),
        quiet=T.kw("g", "頭の中"),
        news=T.cut(6) - .035,
        end=T.kw("h", "無事"),
    )
