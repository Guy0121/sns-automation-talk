"""P03-C. An empty cafe chair joins a date and turns up on the bill."""
STYLE, FILM, VAR = "P03", "P03-queue", "C"
TITLE = "独りが怖い人は、どんな恋を選ぶ？"
CONF = {"pace": 6.8}
PAUSE = {"h": .25}

LINES = [
    ("a", "空席が、デートに来た。", "flat, brisk surveillance report", True),
    ("b", "目の前の相手は、こちらに興味がなさそうだ。隣では、空席が、ずるずる近づいてくる。", "quiet and factual, give the chair one beat", True),
    ("c", "心理学の実験で、まず、恋人がいないことへの不安を質問した。", "plain and clear", True),
    ("d", "次に、架空の相手を見せて、どれくらい興味を持ったかを聞いた。", "clinical but flowing", True),
    ("e", "ひとりが怖い人ほど、自分を気にかけなさそうな相手にも、興味を示した。", "highlight the two parts very lightly", True),
    ("f", "相手が気になる気持ちと、ひとりを避けたい気持ちが、同じ席に座ることがある。", "matter-of-fact, no added emotion", True),
    ("g", "調べたのは、相手への興味。付き合ったかどうかは、追っていない。", "state the limit without slowing down sharply", False),
    ("h", "お会計です。空席さまの分も、あなたに。", "dry as a cashier, short final phrase", True),
]
SAY = {"a": "くうせきが、デートにきた。", "h": "おかいけいです。くうせきさまのぶんも、あなたに。"}


def events(T):
    return dict(
        arrival=T.kw("a", "デート"),
        slide=T.kw("b", "ずるずる"),
        question=T.kw("c", "不安"),
        profile=T.kw("d", "架空"),
        result=T.kw("e", "興味"),
        explain=T.kw("f", "同じ席"),
        limit=T.kw("g", "付き合った"),
        receipt=T.kw("h", "空席"),
    )
