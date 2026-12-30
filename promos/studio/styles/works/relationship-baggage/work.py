"""P02-A: a cardboard box follows a relationship to its new address."""

STYLE, FILM, VAR = "P02", "P02-queue", "A"
TITLE = "浮気した人は、また浮気するのか？"
GATE = True
CONF = {"pace": 7.0}

LINES = [
    ("a", "浮気は、次も起きやすい。", "brisk and matter-of-fact, without a long opening pause", True),
    ("b", "恋の引っ越し便です。新居に届いた箱に、なぜか、前の恋と書いてある。", "dry, as if introducing a short reenactment", True),
    ("c", "ある研究は、二つの交際を追い、パートナー以外と性的な関係を持ったか、本人に聞きました。", "clear, flowing, report the method simply", True),
    ("d", "前にもした人で、次もしたと答えたのは、四十五パーセント。", "clear and firm, little emphasis on the exact percentage", True),
    ("e", "前にはしなかった人で、次にしたと答えたのは、十八パーセント。", "match the previous delivery, crisp and distinct", False),
    ("f", "ただし、前にした人でも、半分以上は、次ではしなかったと答えています。", "turn to the other side of the comparison, brighten slightly", True),
    ("g", "前の行動は手がかり。次の恋の結果まで、決める札ではありません。", "calm and even", True),
    ("h", "お届けの箱です。受取拒否も、できます。", "dry newsroom tag, small smile only", True),
]
SAY = {
    "d": "まえにもしたひとで、つぎもしたとこたえたのは、よんじゅうごパーセント。",
    "e": "まえにはしなかったひとで、つぎにしたとこたえたのは、じゅうはちパーセント。",
    "h": "おとどけのはこです。うけとりきょひも、できます。",
}


def events(T):
    return dict(
        land=T.kw("a", "次も"),
        label=T.kw("b", "前の恋"),
        survey=T.kw("c", "本人"),
        high=T.kw("d", "四十五"),
        low=T.kw("e", "十八"),
        reverse=T.kw("f", "半分以上"),
        clue=T.kw("g", "手がかり"),
        stamp=T.kw("h", "受取拒否"),
    )
