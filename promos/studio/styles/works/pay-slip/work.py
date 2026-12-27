"""P01-A 人間研究ラジオ「給料は同じなのに、なぜ損した気がする？」"""
STYLE, FILM, VAR = "P01", "P01-queue", "A"
TITLE = "給料は同じなのに、なぜ損した気がする？"
CONF = dict(pace=7.8)

LINES = [
    ("a", "先生、給料がしぼみました。", "urgent and brisk, like a straight-faced emergency report", True),
    ("b", "金額は同じ。さっき、同僚の給料を見ただけです。", "matter-of-fact, a tiny pause after same", True),
    ("c", "ある研究で、大学職員の一部に、給与を見られるサイトを知らせました。", "lively but clear, report the study", True),
    ("d", "誰に知らせるかは、くじ引き。知らせなかった人と、仕事の満足度を比べます。", "crisp, punch the word lottery", True),
    ("e", "同じ部署と職種の真ん中より給料が低い人は、仕事の満足度が下がりました。", "building then drop on lower, keep it clear", True),
    ("f", "反対に、上の人は？　満足度が上がったとはいえません。", "one beat of expectation, dry reversal", True),
    ("g", "給料は同じ。変わったのは、自分の給料を見る物差しです。", "warm, steady and conclusive", True),
    ("h", "診断。明細は正常。検索ボタンに、絆創膏を貼っときます。", "doctor's professional deadpan, stress the bandage", True),
]


def events(timing):
    return {
        "deflate": timing.kw("a", "しぼみ"),
        "unchanged": timing.kw("b", "同じ"),
        "notice": timing.kw("c", "サイト"),
        "draw": timing.kw("d", "くじ引き"),
        "drop": timing.kw("e", "下がり"),
        "flat": timing.kw("f", "満足度"),
        "ruler": timing.kw("g", "物差し"),
        "bandage": timing.kw("h", "絆創膏"),
    }
