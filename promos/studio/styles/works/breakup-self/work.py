"""12/28 17:00 JST、P02-A。失恋後の自己概念の変化。"""

STYLE, FILM, VAR = "P02", "P02-queue", "A"
TITLE = "忘れられる失恋と、忘れられない失恋の違いは？"
CONF = dict(pace=7.5)

LINES = [
    ("a", "別れたら、自分が迷子。", "short punchy headline, clearly say the whole line without a pause", True),
    ("b", "その人と出会って、映画を観る私、夜に出かける私が増えました。", "warm, amused, briefly opening up", True),
    ("c", "別れた途端、映画館の前で止まる。あれ、私、何を観たいんだっけ。", "dry recognition, then a genuine moment of confusion", True),
    ("d", "ある研究では、恋で自分の世界が広がった人ほど、別れた後に、自分の一部を失ったと答えました。", "clear factual reporting, emphasize their world grew and their part was lost", True),
    ("e", "別の研究でも、自分がどんな人か分からないほど、別れはつらかった。", "simple and matter of fact, no melodrama", True),
    ("f", "つまり、あの人と一緒にいた私も、恋と一緒にいなくなることがある。", "a quiet beat then a clear realization", True),
    ("g", "忘れられない夜、探していたのは、あの頃の私かもしれません。", "close, gently thoughtful, still brisk", True),
    ("h", "落とし物です。あなたの映画好き、まだここにありますよ。", "dry clerk handing over a ticket, small smile on the last words", True),
]


def events(timing):
    keys = {
        "missing": ("a", "迷子"),
        "grow": ("b", "増え"),
        "stall": ("c", "止まる"),
        "loss": ("d", "失った"),
        "distress": ("e", "つらかった"),
        "reveal": ("f", "いなくなる"),
        "search": ("g", "探して"),
        "ticket": ("h", "映画好き"),
    }
    return {event: timing.kw(*word) for event, word in keys.items()}
