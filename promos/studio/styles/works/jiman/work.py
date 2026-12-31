"""P01-A 人間研究ラジオ：自虐風自慢は、なぜ嫌われるのか？（2027-01-01 12:00、Claude Code）"""
STYLE, FILM, VAR = "P01", "P01-queue", "A"
TITLE = "自虐風自慢は、なぜ嫌われるのか？"
CONF = dict(pace=6.4, tail=1.4)
# (id, 文, 一文ごとの演技, 新しい場面か)
LINES = [
 ("a", "自慢を隠したのに、堂々と自慢するより嫌われた。珍事件です。", "urgent newsflash, straight-faced surprise", True),
 ("b", "手口はこうです。寝てないのに、また表彰されちゃって、つらい。", "reporting, then the quoted part in a fake weary voice", True),
 ("c", "本人は、自慢も同情も、両取りのつもりでございます。", "amused, leaning in", True),
 ("d", "ところが実験では、好かれにくく、有能そうにも見えない。", "crisp turn to the data", True),
 ("e", "愚痴に見せた自慢は、ただの愚痴より、不評でした。", "reporting calmly, adding weight", True),
 ("f", "はて。遠慮して言ったのに、なぜでしょう。", "puzzled, comic doubt", True),
 ("g", "つまり答えは、本音じゃないと、バレているから。", "clear, conclusive", True),
 ("h", "どうせ自慢するなら、そのまま言うほうが、まだましです。", "warm, practical", True),
 ("i", "あなたの「いやあ、全然」も、聞かれておりますよ。", "gentle irony, a smile in the voice", True)]


def events(T):
    b, c, q, kw = T.beat, T.cuts, T.q, T.kw
    hide = q(kw("a", "隠した")); hate = q(kw("a", "嫌われた")); falls = [hate + i * b / 4 for i in range(3)]
    say = q(kw("b", "寝て")); prize = q(kw("b", "表彰")); hard = q(kw("b", "つらい"))
    want1 = q(kw("c", "自慢も")); want2 = q(kw("c", "同情も")); both = q(kw("c", "両取り"))
    like = q(kw("d", "好かれ")); able = q(kw("d", "有能"))
    plain = q(kw("e", "ただの")); bad = q(kw("e", "不評"))
    shy = q(kw("f", "遠慮")); why = q(kw("f", "なぜ"))
    lens = q(kw("g", "本音")); seen = q(kw("g", "バレて"))
    straight = q(kw("h", "そのまま")); better = q(kw("h", "まし"))
    iya = q(kw("i", "いやあ")); heard = q(kw("i", "聞かれて"))
    return dict(hide=hide, hate=hate, falls=falls, say=say, prize=prize, hard=hard, want1=want1, want2=want2, both=both, like=like, able=able,
                plain=plain, bad=bad, shy=shy, why=why, lens=lens, seen=seen, straight=straight, better=better, iya=iya, heard=heard,
                page=[(c[i] - .32, c[i] + .22) for i in (1, 3, 5, 7)], curl=[(c[i] - .16, c[i] + .36) for i in (2, 4, 6, 8)])
