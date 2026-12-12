/* Each lesson uses a stable StudyGuide ID. Within French sentences *...* marks
   the target form. A check stores context, prompt, right choice, foil and reason. */
(function(root, lessons){
  if(typeof module === 'object' && module.exports) module.exports = lessons;
  else root.GrammarLessons = lessons;
})(typeof globalThis !== 'undefined' ? globalThis : this, [
  {
    id: "grammar-1-etre",
    hint: "空欄の前の主語と être をセットで思い出しましょう。C’ は ce の短い形で、動詞は il と同じ形です。",
    title: "「私たちはパリにいます」をどう言う？",
    recap: "「私たち」を nous で言えば nous sommes。会話で on を使うと、同じ二人でも on est です。",
    lead: "友人との会話なら On est à Paris. が自然です。「私たち」を指す on でも、動詞は il や elle と同じ単数の形にします。",
    examples: [
      ["Je *suis* à Paris.","私はパリにいます。","今いる場所を伝えるときは、être のあとに場所を置きます。"],
      ["Nous *sommes* à Paris.","私たちはパリにいます。","グループを代表して近況を書くなら、主語は nous、動詞は sommes。"],
      ["On *est* à Paris !","私たち、パリにいるよ！","友人へのメッセージなら、同じ二人の話でも on est と言えます。"]
    ],
    rule: "まず誰について話すかを決め、その主語に合う être を一つ選びます。続けて場所を置けば「どこにいる」、形容詞を置けば「どんな状態か」が伝わります。",
    forms: [
      ["je suis","私は"],
      ["tu es","親しい相手一人に"],
      ["il / elle / on est","彼は・彼女は・私たちは（会話）"],
      ["nous sommes","私たちは"],
      ["vous êtes","丁寧な相手一人、または複数の相手に"],
      ["ils / elles sont","彼らは・彼女たちは"]
    ],
    pitfall: "On sommes とは言いません。ただし、女性二人が「私たちは準備ができた」と言うときは On est prêtes. と、形容詞を二人に合わせることができます。",
    task: [
      "駅（à la gare）に着いたことを、親しい友人に「私たち、駅にいるよ」と on で伝えてください。",
      "On *est* à la gare !",
      "on のあとには est。駅は女性名詞なので à la gare です。"
    ],
    check: [
      "私たちは市役所の前にいます。",
      "On ___ devant la mairie.",
      "est",
      "sommes",
      "on は「私たち」を指すときも、動詞は il と同じ形です。主語を nous に換えると nous sommes になります。"
    ]
  },
  {
    id: "grammar-1-avoir",
    hint: "年齢や空腹も、持ち物と同じように avoir で表します。J’ は je の短い形で、on は il と同じ活用です。",
    title: "「寒い」は être と avoir のどちら？",
    recap: "自分が寒ければ J’ai froid. コーヒーが冷めていたら Le café est froid.",
    lead: "人が感じる寒さは avoir froid、物が冷たいときは être froid。日本語の「寒い・冷たい」を、誰の感覚か、何の性質かに分けてみましょう。",
    examples: [
      ["J’*ai froid*.","私は寒いです。","寒さを感じている本人が主語です。avoir の前では je が j’ になります。"],
      ["Le café *est froid*.","コーヒーが冷めています。","冷たいのは飲み物そのもの。être と形容詞で状態を述べます。"]
    ],
    rule: "avoir は持ち物を言うときのほか、年齢や身体感覚にも使います。avoir faim（お腹がすいている）、avoir soif（のどが渇いている）、avoir peur（怖い）はまとまりで覚えましょう。",
    forms: [
      ["j’ai","私は"],
      ["tu as","君は"],
      ["il / elle / on a","彼は・彼女は・私たちは（会話）"],
      ["nous avons","私たちは"],
      ["vous avez","あなたは・あなたがたは"],
      ["ils / elles ont","彼らは・彼女たちは"]
    ],
    pitfall: "J’ai chaud. は「暑いです」。今日の天気が暑いと伝えるなら Il fait chaud. です。Je suis chaud. は文脈によって「乗り気だ」など、別の意味になります。",
    task: [
      "友人の子が何歳か尋ねられました。「彼女は８歳です」を ans を使って言ってみましょう。",
      "Elle *a huit ans*.",
      "年齢には avoir ＋ 数 ＋ ans。elle のときは a です。"
    ],
    check: [
      "妹は20歳です。",
      "Ma petite sœur ___ vingt ans.",
      "a",
      "est",
      "年齢は avoir ＋ 数 ＋ ans で表します。主語の ma petite sœur は elle と同じ扱いなので a です。"
    ]
  },
  {
    id: "grammar-1-indefinite",
    hint: "空欄のすぐ後ろの名詞は一つですか、複数ですか。一つのときだけ、男性名詞か女性名詞かを確かめましょう。",
    title: "初めて話す店には、どの冠詞を付ける？",
    recap: "初めて話に出すカフェなら un café、パン屋なら une boulangerie。複数ならどちらも des です。",
    lead: "道を歩いて見つけた一軒を話題に出すとき、相手はどの店かまだ知りません。そんなときの「ある一軒」が un や une です。",
    examples: [
      ["J’ai trouvé *une* boulangerie.","パン屋を一軒見つけました。","boulangerie は女性名詞。相手にとって新しい一軒です。"],
      ["J’ai trouvé *un* café.","カフェを一軒見つけました。","café は男性名詞。同じ一軒でも un を選びます。"],
      ["J’ai trouvé *des* cafés.","カフェを何軒か見つけました。","店が複数で、何軒かを特に言わないときは des です。"]
    ],
    rule: "まず一つか複数かを決めます。単数なら名詞の性に応じて un か une、複数なら性を問わず des が基本です。単語を覚えるときにも une gare のように冠詞を添えると性が残ります。",
    forms: [
      ["un ＋ 男性単数","un billet　切符１枚"],
      ["une ＋ 女性単数","une place　席一つ"],
      ["des ＋ 複数","des billets / des places　何枚か・何席か"]
    ],
    pitfall: "具体的に二枚欲しいなら deux billets。「切符を何枚か」の des billets の des を数詞 deux に置き換えます。",
    task: [
      "窓口で「地図を１枚と、絵はがきを何枚かお願いします」。地図は plan（男性）、絵はがきは carte postale（女性）です。",
      "*Un* plan et *des* cartes postales, s’il vous plaît.",
      "１枚の plan は un、枚数を指定しない cartes postales は des。複数の印は名詞にも形容詞にも付きます。"
    ],
    check: [
      "中庭に自転車が何台かあります。",
      "Dans la cour, il y a ___ vélos.",
      "des",
      "un",
      "初めて話題にする複数の自転車です。1台なら un vélo、何台かなら des vélos と言います。"
    ]
  },
  {
    id: "grammar-1-definite",
    hint: "まず複数かどうかを確認。単数なら、名詞が母音の音で始まるときは、性に関係なく短い形を使います。",
    title: "同じカフェが un から le に変わるのはいつ？",
    recap: "駅前にある一軒の店を un café と紹介したら、次は le café で「その店」と伝えられます。",
    lead: "相手が「どれのことか」を特定できるかが目安です。一度紹介したカフェなら、次の文からは le café で受けられます。",
    examples: [
      ["Il y a *un café* près de la gare.","駅の近くにカフェがあります。","相手が知らない一軒を話題に出します。"],
      ["*Le café* ouvre à huit heures.","そのカフェは８時に開きます。","直前に話した店なので、聞き手も特定できます。"],
      ["J’aime *le café*.","コーヒーが好きです。","飲み物の種類全体を指すときにも定冠詞を使います。"]
    ],
    rule: "定冠詞は名詞の性と数で決めます。初登場でも、二人の目の前にある店など、どれか分かるものには定冠詞を使えます。",
    forms: [
      ["le / la","le train / la gare"],
      ["l’ ＋ 母音・無音の h","l’entrée / l’hôtel"],
      ["les ＋ 複数","les trains / les gares"]
    ],
    pitfall: "Je bois du café. は「コーヒーを飲んでいる」。Je bois le café que tu as préparé. なら「あなたがいれたコーヒーを飲んでいる」です。動詞だけで冠詞は決まりません。",
    task: [
      "「ホテルが一軒あります。そのホテルは駅の近くです」を Il y a と près de la gare で表してください。",
      "Il y a *un hôtel*. *L’hôtel* est près de la gare.",
      "初めは男性単数の un。次は同じホテルを指し、hôtel の h を発音しないので l’ を使います。"
    ],
    check: [
      "自転車を1台借りました。その自転車は赤いです。",
      "J’ai loué un vélo. ___ vélo est rouge.",
      "Le",
      "Un",
      "2文目では、先ほど借りた自転車を指しています。どの1台かが分かるので、男性単数の定冠詞 le を使います。"
    ]
  },
  {
    id: "grammar-1-aller",
    hint: "文の中にもう aller の活用形がありますか。あれば行き先の冠詞に注目。なければ主語に合う形を探しましょう。",
    title: "「パリへ」「美術館へ」「駅へ」は全部 à？",
    recap: "美術館へは au musée、駅へは à la gare。à と le は縮まって au になります。",
    lead: "行き先を表す à は、後ろの冠詞によって形が変わります。まず行き先を le musée、la gare のように冠詞付きで思い浮かべましょう。",
    examples: [
      ["Je vais *à Paris*.","パリへ行きます。","Paris は通常、冠詞なしで使う都市名。à をそのまま添えます。"],
      ["Je vais *au musée*.","美術館へ行きます。","à と le musée の le が一つになり、au musée になります。"],
      ["Je vais *à la gare*.","駅へ行きます。","la は à と縮めないので、à la のままです。"]
    ],
    rule: "aller の現在形は je vais、tu vas、il / elle / on va、nous allons、vous allez、ils / elles vont。後ろに場所を続けると移動を、動詞の原形を続けるとこれからの行動を表せます。",
    forms: [
      ["à ＋ le → au","au marché　市場へ"],
      ["à ＋ la / l’","à la plage / à l’hôtel"],
      ["à ＋ les → aux","aux toilettes　お手洗いへ"],
      ["de ＋ le / les → du / des","du marché / des toilettes　〜から"],
      ["de ＋ la / l’","de la plage / de l’hôtel"]
    ],
    pitfall: "Je vais au musée. は場所への移動。Je vais visiter le musée. は「これから美術館を見学します」。visiter の前に à は入れません。",
    task: [
      "ルーヴル（le Louvre）に向かう予定を「私たちはルーヴルへ行きます」と nous で伝えてください。",
      "Nous *allons au* Louvre.",
      "nous の形は allons。固有名詞でも le Louvre には le が付くので au Louvre です。"
    ],
    check: [
      "昼食の後、私たちは美術館へ行きます。",
      "Après le déjeuner, nous allons ___ musée.",
      "au",
      "à la",
      "musée は語末が e でも男性名詞です。行き先の à と le が一つになり、au musée となります。"
    ]
  },
  {
    id: "grammar-1-er-verbs",
    hint: "動詞の最後を見比べましょう。声に出すと同じ音でも、tu なら末尾に s、ils なら nt が隠れています。",
    title: "parle と parlent は耳で区別できる？",
    recap: "je parle と ils parlent は同じ音。書くときは主語が ils なら語尾を -ent にします。",
    lead: "この二つの動詞の発音は同じです。聞くときは主語に、書くときは主語に応じた語尾に注目しましょう。",
    examples: [
      ["Je *parle* français.","私はフランス語を話します。","主語が je なので語尾は -e です。"],
      ["Mes amis *parlent* français.","友人たちはフランス語を話します。","友人たちは複数。動詞の -ent は発音しません。"],
      ["Nous *parlons* français.","私たちはフランス語を話します。","nous では語尾が -ons に変わり、音の違いも聞こえます。"]
    ],
    rule: "規則的な -er 動詞では、原形の最後の -er を取った部分が語幹です。parler なら parl-。ここに主語に合う語尾を足します。",
    forms: [
      ["je parle","-e"],
      ["tu parles","-es"],
      ["il / elle / on parle","-e"],
      ["nous parlons","-ons"],
      ["vous parlez","-ez"],
      ["ils / elles parlent","-ent"]
    ],
    pitfall: "aller は -er で終わっても不規則です。また、manger は nous mangeons、commencer は nous commençons。g や c の音を保つために綴りが変わります。",
    task: [
      "「あなたはここで働いていますか」を、初対面の人に travailler と vous を使って尋ねてください。",
      "Vous *travaillez* ici ?",
      "travailler の語幹 travaill- に -ez を付けます。語順はそのままで、文末の調子を上げて質問できます。"
    ],
    check: [
      "今夜のお部屋をお探しですか。",
      "Vous ___ une chambre pour ce soir ?",
      "cherchez",
      "cherches",
      "一人に丁寧に尋ねるときも、vous に合わせて chercher の語尾を -ez にします。cherches は tu の形です。"
    ]
  },
  {
    id: "grammar-1-negative",
    hint: "否定の言葉で動詞を前後から挟みます。空欄が動詞の前なら、次の音が母音かどうかも確かめましょう。",
    title: "否定すると、どの冠詞が de になる？",
    recap: "切符が一枚もなければ pas de billet。探している「その切符」がなければ pas le billet です。",
    lead: "「一つも持っていない」と「それを持っていない」を比べます。数や量をゼロにする否定と、特定のものを指す否定では、冠詞の扱いが違います。",
    examples: [
      ["Je n’ai pas *de billet*.","切符を持っていません。","J’ai un billet. を否定すると、目的語の un が de になります。"],
      ["Je n’ai pas *le billet*.","その切符は私の手元にありません。","二人が話題にしている切符を指すので、le が残ります。"],
      ["Ce n’est pas *un billet*.","これは切符ではありません。","être で「何であるか」を言う文では、否定しても un が残ります。"]
    ],
    rule: "活用している動詞を ne と pas で挟みます。母音や無音の h の前では ne が n’ になります。複合過去では助動詞を挟みます。Je n’ai pas payé. は「私は支払っていません」です。",
    forms: [
      ["数・量を否定","un / une / des / du / de la → de、母音などの前では d’"],
      ["特定の対象","le / la / l’ / les はそのまま"],
      ["être のあと","Ce n’est pas une erreur.　間違いではありません。"]
    ],
    pitfall: "「１枚ではなく２枚」と数を対比するときは Je n’ai pas un billet, j’en ai deux ! のように un を残せます。pas の直後を機械的に de に置き換えないようにしましょう。",
    task: [
      "J’ai de l’argent sur moi.（現金を持っています）を「現金を持ち合わせていません」に変えてください。",
      "Je *n’ai pas d’argent* sur moi.",
      "ai を n’ と pas で挟みます。量を否定するので de l’ が de に変わり、母音で始まる argent の前で d’ になります。"
    ],
    check: [
      "私たちは切符を1枚も持っていません。",
      "Nous n’avons pas ___ billets.",
      "de",
      "des",
      "肯定なら Nous avons des billets. です。切符がまったくないことを伝える否定文では、des が de に変わります。"
    ]
  },
  {
    id: "grammar-1-questions",
    hint: "質問に日本語で短く答えてみましょう。場所、時刻、人、それとも「はい・いいえ」で答える質問ですか？",
    title: "列車の「どこ」と「いつ」を聞き分けるには？",
    recap: "Le train part d’où ? は出発地を聞く質問。d’où を quand に替えれば出発日時を聞けます。",
    lead: "欲しい答えを一度思い浮かべます。「３番線から」なら場所、「９時に」なら時刻。答えにあたる部分を疑問詞に置き換えます。",
    examples: [
      ["Le train part *d’où* ?","列車はどこから出ますか。","出発点には de が必要です。de ＋ où で d’où になります。"],
      ["Le train part *quand* ?","列車はいつ出ますか。","日時を広く聞きます。会話では疑問詞を後ろに置けます。"],
      ["*À quelle heure* est-ce que le train part ?","列車は何時に出ますか。","時刻に絞るなら à quelle heure。est-ce que のあとは主語、動詞の順です。"]
    ],
    rule: "「はい・いいえ」で答える質問は Vous partez ? や Est-ce que vous partez ? と作れます。情報を求めるならその前に疑問詞を置きます。改まった場では Quand partez-vous ? のように倒置も使えます。",
    forms: [
      ["où / quand","どこ / いつ"],
      ["qui / qu’est-ce que","誰 / 何を"],
      ["comment / pourquoi","どのように / なぜ"],
      ["combien / combien de","いくら・いくつ / いくつの〜"]
    ],
    pitfall: "「何を探していますか」は会話なら Vous cherchez quoi ?、先頭で尋ねるなら Qu’est-ce que vous cherchez ?。quoi をそのまま est-ce que の前に置くことはできません。",
    task: [
      "駅員に「切符はどこで買えますか」と尋ねましょう。Où est-ce que で始め、je peux acheter un billet を続けてください。",
      "*Où est-ce que* je peux acheter un billet ?",
      "場所を聞くので où。est-ce que のあとでは je peux を倒置しません。"
    ],
    check: [
      "ホテルの受付で「何泊されますか」と尋ねます。",
      "Vous restez ___ de nuits ?",
      "combien",
      "quand",
      "泊数を尋ねるので combien de ＋ 名詞を使います。quand は「いつ」と時点を尋ねる語です。"
    ]
  },
  {
    id: "grammar-1-possessive",
    hint: "「誰の」で候補を絞り、持ち物の性と数で決めます。女性単数でも母音の音で始まる語の前は男性形です。",
    title: "「彼の鍵」と「彼女の鍵」はどう区別する？",
    recap: "レアのかばんは son sac、ポールの鍵は sa clé。持ち物の名詞の性に合わせて son と sa を選びます。",
    lead: "どちらも sa clé と言えます。son と sa の選択を左右するのは、鍵の持ち主の性別ではなく、鍵を表す名詞 clé の性です。",
    examples: [
      ["Léa cherche *son sac*.","レアは自分のかばんを探しています。","sac は男性単数なので son。"],
      ["Paul cherche *sa clé*.","ポールは自分の鍵を探しています。","clé は女性単数なので sa。"],
      ["Léa cherche *ses clés*.","レアは自分の鍵を何本か探しています。","複数になれば、名詞の性にかかわらず ses です。"]
    ],
    rule: "最初に持ち主を表から選びます。次に後ろの名詞を見て、男性単数、女性単数、複数の順に並んだ形から一つ選びます。",
    forms: [
      ["私の","mon / ma / mes"],
      ["君の","ton / ta / tes"],
      ["彼の・彼女の","son / sa / ses"],
      ["私たちの","notre / notre / nos"],
      ["あなたの・あなたがたの","votre / votre / vos"],
      ["彼らの・彼女たちの","leur / leur / leurs"]
    ],
    pitfall: "女性単数でも、直後の語が母音や無音の h で始まれば mon、ton、son を使います。mon amie（私の女友達）でも、間に petite が入ると ma petite amie（私の恋人）です。",
    task: [
      "「彼女は自分の住所を探しています」。adresse は女性名詞です。Elle cherche に続けてください。",
      "Elle cherche *son adresse*.",
      "adresse の最初の音が母音なので son。後ろの語が女性だという点は変わりません。"
    ],
    check: [
      "ポールは駅で自分の妹と落ち合います。",
      "Paul retrouve ___ petite sœur à la gare.",
      "sa",
      "son",
      "所有する人は男性ですが、形を決めるのは後ろの名詞です。petite sœur は女性単数で、子音から始まるので sa です。"
    ]
  },
  {
    id: "grammar-1-adjectives",
    hint: "説明されている人や物を探しましょう。女性形を作る e や、複数を表す s が語尾に必要か考えてみてください。",
    title: "形容詞のどこを変え、どこに置く？",
    recap: "「小さい」は sac に合わせると petit、valise なら petite、valises なら petites です。",
    lead: "「そのかばんは小さい」を「そのスーツケースは小さい」に変えてみましょう。形容詞の語尾を変えると、発音まで変わる場合があります。",
    examples: [
      ["Le sac est *petit*.","そのかばんは小さいです。","sac は男性単数。辞書の基本形を使います。"],
      ["La valise est *petite*.","そのスーツケースは小さいです。","valise は女性単数。petite では最後の t の音が聞こえます。"],
      ["Les valises sont *petites*.","それらのスーツケースは小さいです。","女性複数なので -es。最後の s はここでは発音しません。"]
    ],
    rule: "まず何を説明するかを決め、その名詞の性と数に形容詞を合わせます。規則的な形では女性に -e、複数に -s を足します。名詞の前後どちらに置いても一致が必要です。",
    forms: [
      ["男性単数 → 女性単数","petit → petite / beau → belle"],
      ["男性複数 → 女性複数","petits → petites / beaux → belles"],
      ["名詞の前に置く例","une petite rue　小さな通り"],
      ["名詞のあとに置く例","une porte bleue　青い扉"]
    ],
    pitfall: "「美しい」は un beau jardin、une belle maison。男性単数でも母音や無音の h の直前では un bel hôtel のように bel を使います。",
    task: [
      "「その家々は美しいです」。La maison est belle. の主語を複数にして、文全体を言い直しましょう。",
      "*Les maisons sont belles*.",
      "冠詞と名詞を複数にし、主語に合わせて est を sont に、女性複数の maisons に合わせて belle を belles にします。"
    ],
    check: [
      "このスーツケースは2個とも重いです。",
      "Ces deux valises sont ___.",
      "lourdes",
      "lourds",
      "valise は女性名詞です。2個あるので、lourd に女性の e と複数の s をつけて lourdes にします。"
    ]
  },
  {
    id: "grammar-1-adverbs",
    hint: "「どれくらいよく」と「いつ」のどちらを伝えますか。「よく」「時々」は、活用した動詞のすぐ後ろに置けます。",
    title: "「もう」「まだ」「まだ〜ない」はどう違う？",
    recap: "開店前なら Ce n’est pas encore ouvert. 閉店後なら Ce n’est plus ouvert.",
    lead: "同じ開館時間でも、予想より早く開いたのか、閉まるはずの時間を過ぎても開いているのかで副詞が変わります。",
    examples: [
      ["Le musée est *déjà* ouvert.","美術館はもう開いています。","予想より早く開いていて、今は中に入れます。"],
      ["Le musée est *encore* ouvert.","美術館はまだ開いています。","開いている状態が今も続いています。"],
      ["Le musée *n’est pas encore* ouvert.","美術館はまだ開いていません。","開くのはこれから。pas encore を一組として使います。"]
    ],
    rule: "頻度を表す souvent や toujours は、単純な現在形では活用した動詞のすぐあとによく置きます。Je prends souvent le métro. は「私はよく地下鉄に乗ります」です。",
    forms: [
      ["toujours / souvent","いつも / よく"],
      ["parfois / rarement","ときどき / めったに〜ない"],
      ["ne … jamais","一度も〜ない"],
      ["bientôt / maintenant","もうすぐ / 今"],
      ["tôt / tard","早い時刻に / 遅い時刻に"]
    ],
    pitfall: "「もう開いていない」は Le musée n’est plus ouvert.。pas encore なら開く前、ne … plus なら閉まったあとです。",
    task: [
      "駅に着いたか聞かれました。「私はまだ駅にいません」と Je suis à la gare. を言い換えてください。",
      "Je *ne suis pas encore* à la gare.",
      "suis を ne と pas で挟み、pas のあとに encore を置きます。"
    ],
    check: [
      "開店時間の少し前です。このカフェはまだ開いていません。",
      "Ce café n’est pas ___ ouvert.",
      "encore",
      "déjà",
      "「まだ〜していない」は ne … pas encore です。すでに開いているなら Ce café est déjà ouvert. と言います。"
    ]
  },
  {
    id: "grammar-1-requests",
    hint: "誰がその動作をしますか。許可を求めるなら自分、頼むなら相手です。pouvoir の後ろの動詞は原形にします。",
    title: "自分がしてもいい？ 相手にしてほしい？",
    recap: "窓を開ける許可を求めるなら Je peux ouvrir… ? 相手に頼むなら Vous pouvez ouvrir… ?",
    lead: "同じ「窓を開ける」でも、自分が開ける許可を求めるなら je、相手に開けてもらいたいなら vous を主語にします。",
    examples: [
      ["*Je peux* ouvrir la fenêtre ?","窓を開けてもいいですか。","実際に窓を開けるのは自分です。"],
      ["*Vous pouvez* ouvrir la fenêtre ?","窓を開けてもらえますか。","窓を開けるのは話し相手です。"],
      ["*Vous pourriez* ouvrir la fenêtre, s’il vous plaît ?","窓を開けていただけますか。","pourriez は条件法。相手に判断を委ねる、控えめな頼み方です。"]
    ],
    rule: "pouvoir を主語に合わせて活用し、そのあとに動作を表す動詞の原形を置きます。許可か依頼かで迷ったら、動作をする人を先に決めましょう。",
    forms: [
      ["je peux / tu peux","私が / 君が"],
      ["il・elle・on peut","彼が・彼女が・私たちが（会話）"],
      ["nous pouvons / vous pouvez","私たちが / あなたが・あなたがたが"],
      ["ils・elles peuvent","彼らが・彼女たちが"],
      ["Je voudrais ＋ 名詞","注文で「〜をいただきたいです」"]
    ],
    pitfall: "Vous pouvez ouvrez … のように動詞を二つとも活用しません。Vous ouvrez la fenêtre. と言うときの ouvrez も、pouvez のあとでは ouvrir に戻ります。",
    task: [
      "美術館の係員に「ここで写真を撮ってもいいですか」と尋ねましょう。prendre une photo と ici を使います。",
      "Est-ce que *je peux prendre* une photo ici ?",
      "写真を撮るのは自分なので je peux。Je peux prendre une photo ici ? と語尾を上げても尋ねられます。"
    ],
    check: [
      "お名前のつづりを教えていただけますか。",
      "Vous pouvez ___ votre nom ?",
      "épeler",
      "épelez",
      "主語 vous に合わせて活用するのは pouvoir です。頼みたい動作「つづりを一字ずつ言う」は不定詞 épeler で続けます。"
    ]
  },
  {
    id: "grammar-1-demonstratives",
    hint: "指さした物の数と名詞の性を確認。男性単数なら、空欄のすぐ後ろが母音の音で始まるかも確かめましょう。",
    title: "「この店」は ce、「このホテル」は cet。違いはどこ？",
    recap: "男性単数では ce magasin、母音の前で cet hôtel。女性単数なら母音の前でも cette école です。",
    lead: "店先で「あのお店」と指さすとき、近いか遠いかで ce と cet を分けるわけではありません。まず数、次に名詞の性、最後にすぐ後ろの音を聞きます。",
    examples: [
      ["Tu connais *ce magasin* ?","この店、知ってる？","magasin は男性単数で、最初の音は子音の m。ce を使います。"],
      ["Tu connais *cet hôtel* ?","このホテル、知ってる？","hôtel も男性単数ですが、h は無音です。母音の前で cet の t が聞こえます。"],
      ["Tu connais *cette école* ?","この学校、知ってる？","école は母音で始まっても女性名詞。女性単数なら cette です。"]
    ],
    rule: "ce、cet、cette、ces は、聞き手がどれのことか分かるように指し示す言葉です。le や la の代わりに名詞の前に置きます。二つを区別したいときは ce sac-ci（こちらのかばん）、ce sac-là（あちらのかばん）とも言えます。",
    forms: [
      ["ce ＋ 男性単数","ce train　この列車"],
      ["cet ＋ 男性単数","cet ami / cet hôtel　母音や無音の h の前"],
      ["cette ＋ 女性単数","cette rue / cette adresse　この通り・この住所"],
      ["ces ＋ 複数","ces trains / ces rues　これらの列車・通り"]
    ],
    pitfall: "「このホテル」は cet hôtel ですが、「この小さなホテル」なら ce petit hôtel。すぐ後ろに来るのが petit の p なので ce に戻ります。cet と cette は同じ音なので、書くときは名詞の性を確かめましょう。",
    task: [
      "目の前に並んだ二枚の写真（photos）を指して、「この写真、どちらも好き」と ces と deux を使って言ってみましょう。",
      "J’aime *ces deux photos*.",
      "photos は複数なので ces。数を表す deux は ces と photos の間に入ります。"
    ],
    check: [
      "予約した飛行機を指さして「この飛行機は何時に出発しますか」と尋ねます。",
      "___ avion part à quelle heure ?",
      "Cet",
      "Cette",
      "avion は男性単数で母音から始まります。Cet と Cette は音が同じでも、avion に合うつづりは Cet です。"
    ]
  },
  {
    id: "grammar-1-location",
    hint: "二つの物の位置を思い描いてみましょう。à côté などの後ろでは、de と次の冠詞が一語になることがあります。",
    title: "「駅の前」と「駅の向かい」、同じ場所で待ち合わせできる？",
    recap: "駅の正面にいるなら devant la gare。道を挟んだ向かい側なら en face de la gare です。",
    lead: "駅の出口で待っている人と、通りの反対側で待っている人。どちらも「駅の前」と言えそうですが、フランス語で待ち合わせるときは、駅との位置関係をもう一歩詳しく伝えられます。",
    examples: [
      ["Je suis *devant la gare*.","駅の前にいます。","駅を背にして出口のそばに立っているときなどに使えます。devant に直接 la gare を続けます。"],
      ["Je suis *en face de la gare*.","駅の向かいにいます。","駅と向かい合う位置です。例えば、通りを挟んで駅が正面に見える場所です。"],
      ["Je suis *à côté du kiosque*.","売店の隣にいます。","目印のすぐ横にいるときは à côté de。売店は le kiosque なので、de と le が縮まって du になります。"]
    ],
    rule: "まず位置を表す言葉を選び、目印になる場所や物を続けます。devant や sur はそのまま名詞のまとまりを続けます。à côté de や près de は de まで一緒に覚え、次に来る冠詞に合わせて形を整えましょう。",
    forms: [
      ["sur / sous","sur la chaise / sous la chaise　椅子の上・下"],
      ["dans","dans le sac　かばんの中"],
      ["devant / derrière","devant le cinéma / derrière le cinéma　映画館の前・裏"],
      ["entre … et …","entre le café et la gare　カフェと駅の間"],
      ["près de / loin de","près du parc / loin des commerces　公園の近く・商店から遠く"],
      ["à côté de / en face de","à côté de l’école / en face de la poste　学校の隣・郵便局の向かい"]
    ],
    pitfall: "「机の上に置いた本」は un livre sur le bureau。机に触れずにその上にある「机の上方の棚」は une étagère au-dessus du bureau と言えます。日本語の「上」がどちらの位置なのかを思い浮かべてみましょう。",
    task: [
      "目印は橋（le pont）です。「橋の近くで待ってるよ」と Je t’attends と près de を使って伝えましょう。",
      "Je t’attends *près du pont*.",
      "près de に le pont を続けるので、de と le を一つにして près du pont です。"
    ],
    check: [
      "レンタサイクルの店は、銀行と通りを挟んで向かい合っています。",
      "Le magasin de vélos est ___ la banque.",
      "en face de",
      "à côté de",
      "向かい合う位置なら en face de を使います。à côté de は「隣に」という意味で、銀行のすぐ横を探すことになりそうです。"
    ]
  },
  {
    id: "grammar-1-near-future",
    hint: "「これからする」の部分と「何をするか」の部分に分けます。主語に合わせて変えるのは前の aller だけです。",
    title: "Je vais の後ろに何を続けると「これから〜する」になる？",
    recap: "今から出ると伝えるなら Je vais sortir. 人に合わせて変えるのは vais で、sortir は原形のままです。",
    lead: "玄関で靴を履きながら「今から出かけるよ」と言うときには、今の状況から次に起こることを見通す近接未来がぴったりです。aller の現在形に、これからする動作を一つ足してみましょう。",
    examples: [
      ["Je *vais à la boulangerie*.","パン屋へ行きます。","aller の後ろが場所なので、どこへ移動するかを伝えています。"],
      ["Je *vais acheter* du pain.","これからパンを買います。","aller の後ろに動詞の原形 acheter を置くと、これから何をするかを伝えられます。"],
      ["On *ne va pas sortir* ce soir.","今夜は外出しない予定です。","「〜しない予定」は aller の部分を ne と pas で挟みます。sortir は pas の後ろに置きます。"]
    ],
    rule: "近接未来の形は「aller の現在形 ＋ 不定詞（動詞の原形）」です。主語に合わせて aller を変え、次にする動作は原形で示します。計画のほか、空を見て Il va pleuvoir.（雨が降りそうだ）のように予測を伝えるときにも使います。",
    forms: [
      ["je vais / tu vas","je vais lire / tu vas lire　私が読む・君が読む予定"],
      ["il / elle / on va","on va partir　私たちは出発する予定"],
      ["nous allons / vous allez","nous allons dîner / vous allez dîner　夕食をとる予定"],
      ["ils / elles vont","elles vont travailler　彼女たちはこれから働く"],
      ["ne … pas ＋ 原形","je ne vais pas courir　走らない予定"]
    ],
    pitfall: "「近接」という名前でも、数分以内に限りません。すでに引っ越しの準備を進めているなら、来年の話にも On va déménager l’année prochaine. と言えます。どれくらい先かと同時に、今とのつながりにも注目しましょう。",
    task: [
      "帰りの列車で、「家に帰ったら休むつもり」と je、se reposer（休む）、en rentrant（帰ったら）を使って伝えましょう。",
      "En rentrant, je *vais me reposer*.",
      "主語が je なので vais と me を使います。me は動作を表す reposer のすぐ前です。"
    ],
    check: [
      "映画がもうすぐ始まるので、友達に知らせます。",
      "Le film va bientôt ___.",
      "commencer",
      "commence",
      "主語に合わせて活用した動詞は va です。間に bientôt（もうすぐ）が入っても、始まるという動作は原形の commencer で示します。"
    ]
  },
  {
    id: "grammar-1-imperative",
    hint: "「君に」「皆さんに」「一緒に」のどれですか。ton や vos、丁寧な呼びかけが、どの形を使うかの手がかりです。",
    title: "「待って」「待ってください」「待とう」を言い分けるには？",
    recap: "友達一人には Attends ! 丁寧に頼むなら Attendez ! 自分も一緒なら Attendons ! です。",
    lead: "列車に乗る前、友達を引き止めるのか、ほかのお客さんにお願いするのか、それとも連れに提案するのか。命令形は語尾を変えるだけで、呼びかける相手や自分も行動に加わるかを示せます。",
    examples: [
      ["*Attends* une seconde !","ちょっと待って！","親しい相手一人への呼びかけです。tu attends の tu を言わずに、Attends で始めます。"],
      ["*Attendez* ici, s’il vous plaît.","ここでお待ちください。","丁寧に話す相手一人や複数の人には vous の形を使います。s’il vous plaît を添えるとお願いになります。"],
      ["*Attendons* le prochain train.","次の列車を待ちましょう。","自分も待つ側に入っています。一緒にしようと誘うなら nous の形を選びます。"]
    ],
    rule: "命令形には tu、vous、nous に対応する三つの形があり、主語は置きません。多くの動詞では現在形を手がかりにできます。ただし parler などの -er 動詞では、tu parles の最後の s をふつう落として Parle ! とします。",
    forms: [
      ["tu に向けて","Écoute ! / Prends !　聞いて・取って"],
      ["vous に向けて","Écoutez ! / Prenez !　聞いてください・取ってください"],
      ["nous で誘う","Écoutons ! / Prenons !　聞こう・取ろう"],
      ["ne … pas","N’attends pas. / Ne partez pas.　待たないで・行かないでください"],
      ["être / avoir","Sois prudent. / N’aie pas peur.　気をつけて・怖がらないで"]
    ],
    pitfall: "「行って」は Va ! ですが、「行ってみて」「どうぞ」と y をつなぐと Vas-y ! になります。後ろの y や en と音をつなぐために、Manges-en !（少し食べて）のように s が現れることがあります。",
    task: [
      "友達と地図を広げています。「まずホテルを探そう」と chercher（探す）と d’abord（まず）を使って提案しましょう。",
      "*Cherchons* d’abord l’hôtel.",
      "一緒に探そうと誘うので、nous cherchons から主語を外した Cherchons で始めます。"
    ],
    check: [
      "親しい友達一人に、話す速さを少し落としてほしいと頼みます。",
      "___ un peu plus lentement, s’il te plaît.",
      "Parle",
      "Parles",
      "parler は -er 動詞です。tu parles の語末の s を落とした Parle が、ここで使う命令形です。"
    ]
  },
  {
    id: "grammar-2-past-avoir",
    hint: "主語に合わせるのは avoir です。すでにその形があれば、残りは動作を表す過去分詞。原形と語尾を比べましょう。",
    title: "「写真を撮った」は pris？ それとも prises？",
    recap: "J’ai pris trois photos. の写真を les で先に示すと、pris は女性複数の prises に。",
    lead: "「撮った」と言うとき、誰が撮ったかで変わるのは avoir の形です。過去分詞の pris を変えるかどうかは、撮ったものを表す語の位置で決まります。",
    examples: [
      ["J’*ai pris* trois photos.","写真を3枚撮りました。","prendre の過去分詞は pris です。撮ったものを表す trois photos は、動詞の後ろにあります。"],
      ["Elles *ont pris* trois photos.","彼女たちは写真を3枚撮りました。","主語が女性複数の elles になると、助動詞は ont になります。主語に合わせて pris を変える必要はありません。"],
      ["Elles *les ont prises* au bord de la Seine.","彼女たちはその写真をセーヌ川のほとりで撮りました。","今度は les が先ほどの写真を指します。動詞の前に出た les に合わせて、女性複数の prises と書きます。"]
    ],
    rule: "多くの動詞では、avoir の現在形に過去分詞を続けて、過去の出来事をひとまとまりで伝えます。次に、動詞に前置詞なしでつながる「何を・誰を」に当たる語を探します。これが直接目的語です。直接目的語が前に出ていると、原則として過去分詞をその性・数に合わせます。",
    forms: [
      ["avoir の現在形","j’ai / tu as / il a / nous avons / vous avez / ils ont"],
      ["-er → -é","manger → mangé、jouer → joué"],
      ["finir 型の -ir → -i","finir → fini、choisir → choisi"],
      ["-re で終わる動詞の例","entendre → entendu、perdre → perdu"],
      ["形を覚えたい過去分詞","faire → fait、dire → dit、écrire → écrit"],
      ["見る・読む・取る","voir → vu、lire → lu、prendre → pris"]
    ],
    pitfall: "「写真は撮りませんでした」は Je n’ai pas pris de photos. と言います。否定の ne と pas は、活用している avoir をはさみます。n’ai pas まで言ってから、過去分詞の pris を続けます。",
    task: [
      "「この写真はいつ撮ったの？」と聞かれました。cette photo を代名詞に換え、prendre を使って「昨日撮りました」と答えてください。",
      "Je *l’ai prise* hier.",
      "写真は1枚なので女性単数の la で受けます。ai の前で la は l’ になり、過去分詞には女性単数の e がつきます。"
    ],
    check: [
      "その手紙はどれも昨日私が書きました。",
      "Ces lettres, je les ai ___ hier.",
      "écrites",
      "écrit",
      "les が指すのは女性複数の ces lettres です。直接目的語の les が前にあるので、過去分詞は écrites になります。"
    ]
  },
  {
    id: "grammar-2-past-etre",
    hint: "動作をしたのは誰ですか。être の後ろの過去分詞には、女性なら e、複数なら s、女性だけの複数なら両方を足します。",
    title: "人が上がるときと、荷物を上げるときで何が変わる？",
    recap: "彼女自身が上がったら Elle est montée. 荷物を上げたら Elle a monté les valises.",
    lead: "monter で「自分が上の階へ行った」と言うときは、ふつう être を使います。「荷物を上の階へ運んだ」と、運んだ物を直接目的語に取るときは avoir を使います。",
    examples: [
      ["Léa *est montée* dans sa chambre.","レアは自分の部屋に上がりました。","上がったのはレア自身です。être を使い、女性単数の Léa に合わせて montée と書きます。"],
      ["Léa et Zoé *sont montées* dans leur chambre.","レアとゾエは二人の部屋に上がりました。","二人とも女性なので、助動詞は複数の sont、過去分詞は女性複数の montées です。"],
      ["Léa *a monté* les valises dans sa chambre.","レアはスーツケースを部屋に運び上げました。","「何を上げたか」に答える les valises があるので avoir を使います。後ろの les valises に合わせて語尾を変えることはありません。"]
    ],
    rule: "下の表の動詞を、示した意味で直接目的語を取らずに使うときは、être の現在形に過去分詞を続けます。過去分詞は主語の性・数に合わせ、il est parti、elle est partie、ils sont partis、elles sont parties と書き分けます。この4つの過去分詞は発音が同じです。",
    forms: [
      ["être の現在形","je suis / tu es / il est / nous sommes / vous êtes / ils sont"],
      ["行く・来る","aller → allé、venir → venu"],
      ["着く・出発する","arriver → arrivé、partir → parti"],
      ["入る・出る・帰る","entrer → entré、sortir → sorti、rentrer → rentré"],
      ["上がる・下りる・とどまる","monter → monté、descendre → descendu、rester → resté"],
      ["生まれる・亡くなる・〜になる","naître → né、mourir → mort、devenir → devenu"]
    ],
    pitfall: "「移動したか」だけでは助動詞を決められません。J’ai marché jusqu’à la gare.（駅まで歩きました）では avoir を使います。家にとどまった場合でも、Elle est restée chez elle.（彼女は家にいました）のように rester は être を使います。",
    task: [
      "友人のアリスとジュリーが今朝出発しました。二人を elles で受け、partir と ce matin を使って伝えてください。",
      "Elles *sont parties* ce matin.",
      "partir の複合過去は être で作ります。elles に合わせて sont を選び、parti に女性の e と複数の s をつけます。"
    ],
    check: [
      "彼女たちはオペラ駅で地下鉄を降りました。",
      "Elles ___ descendues à la station Opéra.",
      "sont",
      "ont",
      "ここでは彼女たち自身が降りたので être を使います。elles に合わせて sont を選び、過去分詞は descendues と書きます。"
    ]
  },
  {
    id: "grammar-2-imperfect",
    hint: "現在形の nous の形から -ons を取り、主語に合う語尾を足します。être だけは ét- からです。",
    title: "「待っていた」と「30分待った」はどう違う？",
    recap: "待っている最中を描くなら j’attendais、待った時間をひとまとまりで振り返るなら j’ai attendu です。",
    lead: "待っている最中の様子を伝えるなら半過去、待ち始めてから終わるまでをまとめて報告するなら複合過去です。同じ出来事でも、どこに注目するかで時制が変わります。",
    examples: [
      ["J’*attendais* le bus quand il a commencé à pleuvoir.","バスを待っていたら、雨が降り始めました。","雨が降り始めたとき、すでにバスを待っていました。進行中だったことを半過去、そこに起きた出来事を複合過去で表します。"],
      ["J’*ai attendu* le bus pendant trente minutes.","バスを30分待ちました。","待った時間全体を振り返っています。30分続いたことでも、ひとまとまりの出来事として複合過去を使えます。"],
      ["À l’époque, j’*attendais* le bus ici tous les matins.","当時は毎朝ここでバスを待っていました。","ある朝の一回を取り上げず、当時の習慣として話すので半過去です。"]
    ],
    rule: "半過去は、過去の習慣や、その場の天気・気持ち・年齢などの背景にも使います。作り方は、現在形の nous の形から -ons を取り、下の語尾をつけます。nous attendons なら attend-、nous avons なら av- です。être だけは ét- を使います。",
    forms: [
      ["je ＋ -ais","j’attendais / j’étais"],
      ["tu ＋ -ais","tu attendais / tu étais"],
      ["il・elle・on ＋ -ait","elle attendait / elle était"],
      ["nous ＋ -ions","nous attendions / nous étions"],
      ["vous ＋ -iez","vous attendiez / vous étiez"],
      ["ils・elles ＋ -aient","ils attendaient / ils étaient"]
    ],
    pitfall: "「その時点ですでに終わっていた」なら大過去です。「私が着いたとき、バスはもう出ていた」は Quand je suis arrivé, le bus était déjà parti. となります。partir の助動詞 être を半過去の était にし、過去分詞 parti を続けています。",
    task: [
      "「私たちが映画を見ていたら、電話が鳴りました」を、regarder un film、quand、le téléphone、sonner を使って言ってください。",
      "Nous *regardions* un film quand le téléphone a sonné.",
      "映画を見ている途中で電話が鳴りました。背景は nous regardons から作る半過去の regardions、電話が鳴った出来事は複合過去の a sonné です。"
    ],
    check: [
      "ニナが皿を洗っている最中に、電話が鳴りました。",
      "Nina ___ la vaisselle quand le téléphone a sonné.",
      "faisait",
      "a fait",
      "電話が鳴ったとき、皿洗いはすでに始まっていて、まだ終わっていません。その時点で進行中の動作を描くので、半過去の faisait を使います。"
    ]
  },
  {
    id: "grammar-2-partitive",
    hint: "まず否定文かどうかを確認。肯定文なら次の名詞の性と最初の音に注目し、量を決めずに言う形を選びましょう。",
    title: "コーヒーは le café、du café、それとも un café？",
    recap: "コーヒーが好きなら J’aime le café. 量を決めずに飲むなら du café、一杯注文するなら un café。",
    lead: "コーヒー全般が好きなら le café、飲む量を決めずに話すなら du café、お店で一杯注文するなら un café と使い分けます。",
    examples: [
      ["J’aime *le café*.","コーヒーが好きです。","コーヒーという飲み物全般が好きなので、定冠詞の le を使います。"],
      ["Le matin, je bois *du café*.","朝はコーヒーを飲みます。","何杯かは示さず、飲むものを量として捉えているので、部分冠詞の du を使います。"],
      ["Je voudrais *un café*, s’il vous plaît.","コーヒーを一杯お願いします。","店で注文する一杯は数えられます。不定冠詞の un を使います。"]
    ],
    rule: "量を特に決めずに「いくらかの」と表すとき、男性単数名詞の前には du、女性単数名詞の前には de la を置きます。母音や無音の h で始まる語の前は、男女どちらも de l’ です。日本語では「いくらかの」と訳さないことが多いです。",
    forms: [
      ["男性名詞","du pain（パン）、du sucre（砂糖）"],
      ["女性名詞","de la confiture（ジャム）、de la monnaie（小銭）"],
      ["母音・無音の h","de l’eau（水）、de l’huile（油）"],
      ["形のないもの","écouter de la musique（音楽を聴く）"],
      ["量を指定する場合","une tasse de café（コーヒー一杯）"],
      ["量を否定する場合","pas de café、pas d’eau"]
    ],
    pitfall: "Je ne bois pas de café.（コーヒーを飲みません）では、飲む量がゼロなので du が de に変わります。一方、Ce n’est pas du café.（これはコーヒーではありません）のように、être の後で飲み物の種類を否定するときは du が残ります。",
    task: [
      "コーヒーの飲み方を聞かれました。mettre、sucre、dans mon café を使い、「コーヒーには砂糖を入れません」と伝えてください。",
      "Je ne mets pas *de sucre* dans mon café.",
      "肯定なら Je mets du sucre dans mon café. です。砂糖をまったく入れないという否定では、直接目的語の前の du が de に変わります。"
    ],
    check: [
      "グラスの中身を説明します。「牛乳ではありません。りんごジュースです」",
      "Ce n’est pas ___ lait. C’est du jus de pomme.",
      "du",
      "de",
      "être の後で飲み物の種類を否定しているので du が残ります。飲む量を否定する Je ne bois pas de lait. とは区別します。"
    ]
  },
  {
    id: "grammar-2-reflexive",
    hint: "「自分を」の部分を主語に合わせます。主語が nous や vous なら同じ語が続き、母音の前では短くなる形もあります。",
    title: "nous nous と同じ語を2回書くのはなぜ？",
    recap: "Nous nous promenons. の最初の nous は主語、次の nous は se promener の一部です。",
    lead: "Nous nous promenons. の最初の nous は「私たちは」という主語、次の nous は se promener の se が主語に合わせて変わった形です。同じつづりでも役割が違います。",
    examples: [
      ["Je *me promène* dans le parc.","私は公園を散歩します。","一人で散歩する場面です。主語が je なので、se promener の se を me にします。"],
      ["Nous *nous promenons* dans le parc.","私たちは公園を散歩します。","主語を nous にすると、se も nous に変わります。動詞の形は promenons です。"],
      ["Nous allons *nous promener* dans le parc.","これから公園を散歩します。","aller に続くのは不定詞です。二つ目の nous は、意味の上で組になる promener のすぐ前に置きます。"]
    ],
    rule: "辞書で se や s’ がついた動詞を見たら、まず主語に合う代名詞を選び、次に動詞を活用します。me・te・se は母音や無音の h の前で m’・t’・s’ になります。否定では Je ne me lève pas tôt.（私は早起きしません）のように ne を代名詞の前に置きます。",
    forms: [
      ["je → me / m’","je me lève（起きる）"],
      ["tu → te / t’","tu t’appelles（〜という名前だ）"],
      ["il・elle・on → se / s’","elle s’habille（服を着る）"],
      ["nous → nous","nous nous promenons（散歩する）"],
      ["vous → vous","vous vous dépêchez（急ぐ）"],
      ["ils・elles → se / s’","ils s’amusent（楽しむ）"]
    ],
    pitfall: "「歯を磨きます」は Je me brosse les dents. です。me で誰の歯かが分かるので、ふつうは les dents と言います。一方、On se retrouve où ? の se は「お互いに」の意味で、文全体で「どこで待ち合わせますか」となります。",
    task: [
      "以前会った方に、vous を使って「私のことを覚えていますか」と尋ねてください。「覚えている」は se souvenir de です。",
      "Vous *vous souvenez* de moi ?",
      "主語が vous なので se も vous に変わります。「私のことを」は de の後に moi を置いて表します。"
    ],
    check: [
      "私たちは明日の朝、夜明けに起きる予定です。",
      "Demain matin, nous allons ___ lever à l’aube.",
      "nous",
      "se",
      "se lever の se は主語に合わせて nous に変わります。ここでは不定詞 lever のすぐ前に置きます。"
    ]
  },
  {
    id: "grammar-2-pronouns",
    hint: "代名詞の代わりに人や物の名前を戻しましょう。動詞に直接続くか、à を挟んで相手を示すかが手がかりです。",
    title: "同じ「彼女に電話する」でも l’ と lui があるのはなぜ？",
    recap: "「彼女に電話する」は Je l’appelle. 動詞を téléphoner à に替えると Je lui téléphone.",
    lead: "appeler Léa と téléphoner à Léa はどちらも「レアに電話する」です。代名詞を選ぶ手がかりは、日本語の「に」よりも、フランス語で人の名前の前に à を置くかどうかです。",
    examples: [
      ["Je *l’appelle* ce soir.","今晩、彼女に電話します。","appeler Léa は名前に直接つながります。女性単数の la を選び、母音で始まる appelle の前で l’ にします。"],
      ["Je *lui téléphone* ce soir.","今晩、彼女に電話します。","téléphoner à Léa の à Léa はひとまとまりで lui に換えます。電話の相手が男性でも lui です。"],
      ["Je *lui ai téléphoné* hier soir.","昨晩、彼女に電話しました。","複合過去では lui を助動詞 ai の前に置きます。lui は間接目的語なので、過去分詞の形は変わりません。"]
    ],
    rule: "まず名前のまま文を作り、動詞とのつながりを確かめます。voir Léa や appeler Léa のような直接目的語には le・la・les、parler à Léa や téléphoner à Léa のような間接目的語には lui・leur を使います。ふつうは活用した動詞の前、不定詞の目的語ならその不定詞の前に置きます。",
    forms: [
      ["男性・女性の単数を直接受ける","Je le vois. / Je la vois."],
      ["直接目的語の複数","Je les vois."],
      ["一人に・複数の人に","Je lui parle. / Je leur parle."],
      ["私・君を、私・君に","Il me regarde. / Il te parle."],
      ["私たち・あなたを、私たち・あなたに","Elle nous invite. / Elle vous écrit."],
      ["不定詞の前","Je vais lui téléphoner."]
    ],
    pitfall: "à があれば必ず lui になるわけではありません。penser à Léa（レアのことを考える）は Je pense à elle. と言います。相手に話しかける parler à と違い、penser à の後で人を指すときは à を残します。",
    task: [
      "「ご両親にもう電話しましたか」と聞かれました。téléphoner を使い、「いいえ、まだ電話していません」と、ご両親を代名詞に換えて答えてください。",
      "Non, je ne *leur* ai pas encore téléphoné.",
      "à mes parents は相手が複数なので leur です。leur は助動詞 ai の前に置き、ne … pas encore で「まだ〜していない」と伝えます。"
    ],
    check: [
      "両親から質問されました。二人にすぐ返事をします。",
      "Mes parents m’ont posé une question. Je ___ réponds tout de suite.",
      "leur",
      "les",
      "répondre à mes parents の à mes parents は、複数の人を指す間接目的語です。「二人に」を leur で受けます。"
    ]
  },
  {
    id: "grammar-2-future",
    hint: "未来形の r の後ろは avoir の現在形が手がかり。nous と vous では先頭の av を除きます。",
    title: "「着いたら」の quand の後も未来形にする？",
    recap: "未来の「着いたら」は quand tu arriveras。「もし着いたら」と条件を付けるなら si tu arrives です。",
    lead: "これからの予定について話すとき、「〜したら」が時点を示すなら quand の後も未来形にします。「もし〜なら」と条件をつける si の後には、現在形を使います。",
    examples: [
      ["Quand tu *arriveras* à Lyon, on ira au musée.","リヨンに着いたら、一緒に美術館へ行きましょう。","相手がリヨンに来ることを前提に、そのとき何をするかを話しています。quand の後の arriver も、主文の aller も単純未来です。"],
      ["Si tu *arrives* à Lyon avant midi, on ira au musée.","もし正午前にリヨンに着いたら、一緒に美術館へ行きましょう。","正午前に着けるかどうかは未定です。実現の可能性がある条件を si で示すとき、ここでは現在形の arrives を使います。"],
      ["Samedi, on *va visiter* le musée.","土曜日はその美術館を見学する予定です。","すでに立てている予定を伝える場面です。aller の現在形に不定詞を続ける近接未来も使えます。"]
    ],
    rule: "単純未来は、未来を表す語幹に主語ごとの語尾をつけます。規則的な動詞では、parler や finir は不定詞をそのまま使い、prendre のような -re の動詞は最後の e を取ります。特別な語幹を使う動詞も語尾は共通です。",
    forms: [
      ["単数の語尾","je -ai / tu -as / il・elle・on -a"],
      ["複数の語尾","nous -ons / vous -ez / ils・elles -ont"],
      ["規則的な作り方","je parlerai / tu finiras / il prendra"],
      ["être → ser-、avoir → aur-","tu seras / vous aurez"],
      ["aller → ir-、faire → fer-","nous irons / il fera"],
      ["venir・pouvoir・voir","ils viendront / je pourrai / on verra"]
    ],
    pitfall: "単純未来と近接未来は、何日先かだけでは決まりません。今夜の約束でも Je te téléphonerai ce soir.（今夜電話します）と言えます。反対に、来年のことでも、今決まっている予定なら On va déménager l’année prochaine.（来年引っ越す予定です）と言えます。",
    task: [
      "週末の相談で「天気がよければ、私たちはピクニックに行きます」と伝えてください。si、faire beau、nous、aller pique-niquer を使います。",
      "S’il fait beau, nous *irons* pique-niquer.",
      "条件を表す si と il はつながって s’il になります。条件は現在形の fait、実現したらすることは単純未来の irons で表します。"
    ],
    check: [
      "カーンに着いたら、駅までお迎えに行きます。",
      "Quand vous ___ à Caen, je viendrai vous chercher à la gare.",
      "arriverez",
      "arriveriez",
      "これから到着する時点を quand で示しています。到着も迎えに行くことも単純未来で表します。arriveriez は条件法です。"
    ]
  },
  {
    id: "grammar-2-comparison",
    hint: "「より」「同じくらい」「いちばん」のどれですか。「よりよい」は物の良さと動作の上手さで言葉が変わります。",
    title: "「もっといい」は meilleur と mieux のどちら？",
    recap: "タルトの味なら La tarte est meilleure. 料理の腕なら Elle cuisine mieux.",
    lead: "出来上がった料理のおいしさを比べるなら、名詞の性質を表す bon の比較級 meilleur を使います。料理の腕前を比べるなら、動作を説明する bien の比較級 mieux を使います。",
    examples: [
      ["La tarte de Léa est *meilleure que* la mienne.","レアのタルトは私のよりおいしいです。","比べるのはタルトの味です。tarte は女性単数なので、meilleur に e をつけます。"],
      ["Léa cuisine *mieux que* moi.","レアは私より料理が上手です。","どのくらい上手に料理するかを比べています。動詞 cuisine を説明する mieux は、主語が変わっても同じ形です。"],
      ["C’est *la meilleure tarte* du concours.","コンクールでいちばんおいしいタルトです。","二つのタルトを比べる段階から、出品作全体の中でいちばんという最上級に変わりました。女性名詞に合わせて la meilleure にします。"]
    ],
    rule: "形容詞や副詞の前に plus・aussi・moins を置き、比べる相手を que の後に置きます。名詞の量や数を比べるときは de を使います。「いちばん〜なもの」を選ぶときは、名詞の性・数に合わせて le plus、la plus、les plus と形容詞を組み合わせます。",
    forms: [
      ["より速い","plus rapide que …"],
      ["同じくらい速く","aussi vite que …"],
      ["それほど高くない","moins cher que …"],
      ["数や量が多い・同じ・少ない","plus de / autant de / moins de ＋ 名詞 ＋ que …"],
      ["いちばん美しい写真","la plus belle photo"],
      ["いちばん上手に歌う","chanter le mieux"]
    ],
    pitfall: "「同じくらい」は、比べるものによって形が変わります。Elle cuisine aussi bien que moi. は「私と同じくらい上手に料理します」。Elle fait autant de tartes que moi. は「私と同じ数のタルトを作ります」です。",
    task: [
      "友人が持っている本の数を比べます。「私はあなたよりたくさん本を持っています」を、avoir、livres、toi を使って言ってください。",
      "J’ai *plus de livres que* toi.",
      "比べているのは本の数なので plus de の後に livres を置きます。比較の相手を表す que の後には、tu の強勢形 toi を使います。"
    ],
    check: [
      "リナは以前より歌が上手になりました。",
      "Lina chante ___ qu’avant.",
      "mieux",
      "meilleure",
      "歌うという動作の上手さを比べるので、bien の比較級 mieux を使います。meilleure は女性名詞の性質を比べる形容詞です。"
    ]
  },
  {
    id: "grammar-2-y-en",
    hint: "省いた言葉を文に戻しましょう。行き先や居場所を指すのか、出発点や「いくつ・どれだけ」を指すのかに注目です。",
    title: "同じ市場でも「そこへ」は y、「そこから」は en？",
    recap: "市場へ行くなら J’y vais. 市場から戻るなら J’en reviens. 行き先は y、出発点は en です。",
    lead: "行き先や居場所なら y、出発点なら en が使えます。市場で買った物について話すときには、量や数を表す別の使い方の en も登場します。",
    examples: [
      ["Le marché ? J’*y vais* le samedi.","市場ですか。土曜日に行きます。","aller au marché の au marché が行き先です。ここを y に換え、vais の前に置きます。"],
      ["Le marché ? J’*en reviens*.","市場ですか。ちょうどそこから帰ってきたところです。","revenir du marché の du marché は出発点です。de で導かれるこの部分を en で受けます。"],
      ["Des pommes ? J’*en ai acheté trois*.","りんごですか。3個買いました。","何を買ったかは en で受け、個数の trois は文の後ろに残します。複合過去では en は助動詞 ai の前です。"]
    ],
    rule: "まず代名詞に換える前の形を考えます。場所を表す à・en・dans などのまとまりや、penser à の後の物事は y で受けます。de で始まる場所・物事や、du pain、des pommes のように量や数が決まっていないものは en で受けます。",
    forms: [
      ["居場所","J’habite en France. → J’y habite."],
      ["考えていること","Je pense au voyage. → J’y pense."],
      ["出発点","Je viens du Japon. → J’en viens."],
      ["量を決めずに","Je veux du pain. → J’en veux."],
      ["数を残す","J’ai deux billets. → J’en ai deux."],
      ["否定する","Je ne veux pas de pain. → Je n’en veux pas."]
    ],
    pitfall: "「行きましょうか」は On y va ? ですが、相手を促す「どうぞ」「行ってみて」は Vas-y ! と言います。肯定の命令では y を動詞の後ろに置きます。Va ! に y をつなぐときには、発音を滑らかにする s を加えます。",
    task: [
      "パン屋で「クロワッサンはいくつにしますか」と聞かれました。croissants を繰り返さず、prendre の現在形で「4個いただきます」と答えてください。",
      "J’*en prends quatre*.",
      "en がクロワッサンを指し、quatre で数を伝えます。en は prends の前に置き、je とつなげて j’en にします。"
    ],
    check: [
      "「切手を持っていますか」「はい、5枚あります」",
      "Tu as des timbres ? — Oui, j’___ ai cinq.",
      "en",
      "y",
      "何を持っているかは en で受け、枚数の cinq は残します。場所を表す y はここでは使いません。"
    ]
  },
  {
    id: "grammar-2-irregular",
    hint: "和訳から動詞の原形を考え、主語とセットで言ってみましょう。単数と複数で語の途中の音が変わる動詞もあります。",
    title: "「乗ります」が「乗れます」になると、どこを変える？",
    recap: "「乗る」は je prends。「乗れる」は je peux prendre。peux の後ろには原形が続きます。",
    lead: "「乗ります」なら prendre を活用します。「乗れます」「乗らなければなりません」と言うときは、先に来る pouvoir や devoir を活用し、prendre は不定詞のままにします。",
    examples: [
      ["Je *prends* le train de huit heures.","8時の列車に乗ります。","prendre を主語の je に合わせます。単数形は je prends、tu prends、il prend で、どれも d が残ります。"],
      ["Je *peux prendre* le train de huit heures.","8時の列車に乗れます。","予定が合って乗れると伝える場面です。pouvoir を peux にし、乗るという動作は prendre のまま続けます。"],
      ["Je *dois prendre* le train de huit heures.","8時の列車に乗らなければなりません。","その列車に乗る必要があるなら、peux を dois に換えます。後ろの prendre は変わりません。"]
    ],
    rule: "「できる」なら pouvoir、「したい」なら vouloir、「する必要がある」なら devoir を選びます。下の表はすべて je、nous、vous、ils の順です。例えば prendre は複数形で d が消え、ils では n が二つになります。finir 型の規則動詞では、nous finissons、ils finissent のように複数形に -iss- が入ります。",
    forms: [
      ["prendre（取る・乗る）","prends / prenons / prenez / prennent"],
      ["faire（する・作る）","fais / faisons / faites / font"],
      ["venir（来る）","viens / venons / venez / viennent"],
      ["pouvoir（できる）","peux / pouvons / pouvez / peuvent"],
      ["vouloir（したい）","veux / voulons / voulez / veulent"],
      ["devoir（する必要がある）","dois / devons / devez / doivent"]
    ],
    pitfall: "je peux と il peut、je veux と il veut は、音だけでは語尾の違いが分かりません。主語を見てつづりを決めます。否定は Elle ne peut pas venir.（彼女は来られません）のように、活用した動詞を ne と pas ではさみます。",
    task: [
      "駅の窓口で「この切符を交換していただけますか」と頼みます。vous、pouvoir、échanger ce billet、s’il vous plaît を使ってください。",
      "Vous *pouvez échanger* ce billet, s’il vous plaît ?",
      "vous に合わせて pouvoir を pouvez にします。相手にしてほしいことは、不定詞 échanger の後に ce billet を続けて表します。"
    ],
    check: [
      "彼らは最終の地下鉄に乗らなければなりません。",
      "Ils ___ prendre le dernier métro.",
      "doivent",
      "devons",
      "devoir の現在形は nous devons、ils doivent です。主語が ils なので doivent を選び、prendre は不定詞のままです。"
    ]
  },
  {
    id: "grammar-2-recent-past",
    hint: "「〜したばかり」の基準は今ですか、過去ですか。時制を決めるのは venir で、de の後ろには原形が続きます。",
    title: "「たった今、着いたよ」をどう伝える？",
    recap: "着いたばかりなら Je viens d’arriver. そのとき着いたばかりだったなら Je venais d’arriver.",
    lead: "「もう駅にいる？」と聞かれたら、着いた直後だと伝えてみましょう。venir de の後ろに、今しがた終わった動作を置きます。",
    examples: [
      ["Je *viens d’arriver* à la gare.","たった今、駅に着きました。","着いたのは話している今のすぐ前です。母音で始まる arriver の前で de は d’ に変わります。"],
      ["Le train *vient de partir*.","列車はたった今、出たところです。","主語が le train なので vient。partir は子音で始まるため de をそのまま置きます。"],
      ["Quand tu as appelé, je *venais de monter* dans le train.","君が電話をくれたとき、私は列車に乗ったばかりでした。","電話が来た時点から少し前を振り返っています。venir を半過去の venais にして、基準を過去に移します。"]
    ],
    rule: "この形を近接過去と呼びます。主語と時制に合わせて変えるのは venir です。de の後ろには辞書に載っている形のままの動詞（不定詞）を置きます。",
    forms: [
      ["今の直前","je viens / tu viens / il・elle・on vient ＋ de ＋ 不定詞"],
      ["複数の主語","nous venons / vous venez / ils・elles viennent ＋ de ＋ 不定詞"],
      ["母音・無音の h の前","elle vient d’ouvrir（開けたところ）／ il vient d’hériter（相続したところ）"],
      ["過去のある時点の直前","je venais / on venait ＋ de ＋ 不定詞"]
    ],
    pitfall: "Je viens de Lyon. は「リヨンから来ました」。de の後ろが地名なら出発地です。Je viens de quitter Lyon. なら quitter（離れる）が続くので「リヨンを出たところです」。",
    task: [
      "友人に「今、昼食を食べ終えたところです」と伝えてください。動詞は finir と déjeuner を使います。",
      "Je *viens de finir* de déjeuner.",
      "最初の de は venir de、次の de は finir de（〜し終える）の一部です。まず je viens de を作り、finir de déjeuner を続けます。"
    ],
    check: [
      "お店の前で「パン屋さんは開いたばかりだよ」と教えます。",
      "La boulangerie vient ___.",
      "d’ouvrir",
      "de ouvrir",
      "「開いたばかり」は venir de ＋ ouvrir。ouvrir は母音で始まるので d’ouvrir と続けて書きます。"
    ]
  },
  {
    id: "grammar-2-duration",
    hint: "時間を線で描いてみましょう。今まで続く線、終わった区間、今からさかのぼった点、これから先の点のどれですか？",
    title: "「3日間」「3日前」「3日後」をどう区別する？",
    recap: "3日前に出発なら il y a trois jours、3日後なら dans trois jours。今も続いていれば depuis、期間を区切るなら pendant。",
    lead: "「パリに3日」という予定でも、まだ滞在中なのか、もう旅を終えたのかで伝え方が変わります。まず「いつ？」と「どれくらいの間？」のどちらに答えるか考えましょう。",
    examples: [
      ["Je suis à Paris *depuis trois jours*.","3日前からずっとパリにいます。","3日前に滞在が始まり、今も続いています。今の状態に注目して現在形の suis を使います。"],
      ["Je suis restée à Paris *pendant trois jours*.","私はパリに3日間滞在しました。","旅を終えた女性が滞在期間をまとめて語っています。期間の長さを pendant で示します。"],
      ["Paul est parti *il y a trois jours* et il revient *dans deux jours*.","ポールは3日前に出発し、2日後に戻ってきます。","今から過去へさかのぼるのが il y a。今から先を数えるのが dans です。revient は決まっている予定を表す現在形です。"]
    ],
    rule: "depuis には出発点や経過した時間を続けます。pendant はある活動が続く期間をひとまとまりで示します。il y a と dans に期間を続けると、今から見てどれだけ前か、どれだけ先かが分かります。",
    forms: [
      ["depuis ＋ 起点・期間","depuis lundi（月曜から）／ depuis une heure（1時間前からずっと）"],
      ["pendant ＋ 期間","pendant une heure（1時間の間）"],
      ["il y a ＋ 期間","il y a une heure（1時間前に）"],
      ["dans ＋ 期間","dans une heure（今から1時間後に）"]
    ],
    pitfall: "pendant は未来の予定にも使えます。Le magasin fermera dans une heure. は「店はあと1時間で閉まる」、Le magasin fermera pendant une heure. は「店は1時間、営業を休む」です。",
    task: [
      "新しい仕事について、depuis と travailler を使い「私は9月からここで働いています」と伝えてください。",
      "Je travaille ici *depuis septembre*.",
      "9月が働き始めた時点です。現在も同じ職場で働いているので travaille と現在形で表します。"
    ],
    check: [
      "あと10分でバスが来ます。",
      "Le bus arrive ___ dix minutes.",
      "dans",
      "pendant",
      "バスが来るまでの残り時間を示します。到着まであと10分なら dans dix minutes です。"
    ]
  },
  {
    id: "grammar-2-negatives",
    hint: "和訳の「一度も」「もう」「何も」「誰も」を探しましょう。人や物が主語のときは、否定する言葉が文の先頭に来ます。",
    title: "「もう行かない」と「一度も行かない」を言い分けるには？",
    recap: "以前はしていたなら ne … plus、一度もしないなら ne … jamais。物事なら rien、人なら personne も使えます。",
    lead: "pas を言い換えると、否定する内容を細かく伝えられます。以前との変化、頻度、対象のどれを伝えたいか考えてみましょう。",
    examples: [
      ["Je ne vais *plus* au cinéma.","私はもう映画館に行きません。","以前は行っていました。習慣が変わったことを plus で伝えています。"],
      ["Je ne vais *jamais* au cinéma.","私は映画館にはまったく行きません。","行く頻度がゼロという意味です。以前の習慣がどうだったかまでは分かりません。"],
      ["Je n’ai *rien* vu et je n’ai entendu *personne*.","何も見なかったし、誰の声も聞きませんでした。","複合過去で「何も見なかった」なら rien が過去分詞 vu の前。「誰の声も聞かなかった」なら personne が entendu の後ろです。"]
    ],
    rule: "書くときは、活用した動詞の前に ne を置きます。母音や無音の h の前では n’ になります。否定する意味がすでにある jamais、plus、rien、personne を使うとき、ふつう pas は重ねません。",
    forms: [
      ["ne … plus","Je ne danse plus.（もう踊りません）"],
      ["ne … jamais","Je n’ai jamais dansé.（踊ったことがありません）"],
      ["ne … rien","Je n’ai rien acheté.（何も買いませんでした）"],
      ["ne … personne","Je n’ai vu personne.（誰も見ませんでした）"],
      ["主語の位置","Rien ne bouge.（何も動きません）／ Personne ne vient.（誰も来ません）"]
    ],
    pitfall: "「誰も来なかった」の「誰も」は、来る動作の主語です。Personne n’est venu. と文頭に置き、後ろに n’ を残します。une personne と冠詞が付くと「一人の人」という意味になります。",
    task: [
      "友人に「今朝は何も食べなかった」と伝えます。manger の複合過去と rien を使ってください。",
      "Je *n’ai rien mangé* ce matin.",
      "ai の前に n’、mangé の前に rien を置きます。ce matin で今朝のことだと分かります。"
    ],
    check: [
      "図書館で知り合いを探しましたが、「ここには知っている人が誰もいません」と伝えます。",
      "Je ne connais ___ ici.",
      "personne",
      "rien",
      "知っている「人」が一人もいないので personne です。rien は物事を指します。"
    ]
  },
  {
    id: "grammar-2-knowing",
    hint: "空欄の後ろに注目。人や場所の名前が続きますか、それとも「〜だということ」や「〜のしかた」が続きますか？",
    title: "「あの店を知ってる」と「店がどこか知ってる」は同じ？",
    recap: "お店を知っているなら Je connais ce magasin. 場所が分かるなら Je sais où il est. できることは savoir ＋ 不定詞で表せます。",
    lead: "「知ってるよ」と答える前に、続く言葉に注目しましょう。人や場所になじみがあるなら connaître。知っている内容を文で説明するなら savoir が便利です。",
    examples: [
      ["Je *connais* cette boulangerie.","このパン屋さんを知っています。","店そのものを知っています。connaître の後ろに店を表す名詞のまとまりを置きます。"],
      ["Je *sais* où elle se trouve.","その店がどこにあるか知っています。","知っている情報は「店がどこにあるか」です。où に始まる文の前に savoir を置きます。"],
      ["Je *sais faire* du pain.","私はパンを作れます。","作る技術を身につけています。savoir に不定詞 faire を直接続けると「作り方を知っている」という意味になります。"]
    ],
    rule: "人と知り合いだったり、場所や作品になじみがあったりする場合は connaître が自然です。「〜だと知っている」は savoir que、「いつ・なぜ・どうやって〜か知っている」は savoir に quand、pourquoi、comment などを続けます。",
    forms: [
      ["savoir の現在形","je sais / tu sais / on sait / nous savons / vous savez / ils savent"],
      ["connaître の現在形","je connais / tu connais / on connaît / nous connaissons / vous connaissez / ils connaissent"],
      ["savoir ＋ 文","Je sais que tu es là.（君がそこにいるのを知っています）"],
      ["savoir ＋ 不定詞","Elle sait nager.（彼女は泳げます）"],
      ["connaître ＋ 名詞","Il connaît bien Nantes.（彼はナントに詳しいです）"]
    ],
    pitfall: "la réponse（答え）のように、savoir と connaître のどちらも使える名詞があります。「名詞なら必ず connaître」と覚えると行き詰まります。迷ったら、まずよく使う形を文ごと覚えましょう。",
    task: [
      "友人が宿を探しています。「この近くにいいホテルを一軒知っているよ」と、un bon hôtel と près d’ici を使って伝えましょう。",
      "Je *connais* un bon hôtel près d’ici.",
      "紹介したいのは具体的なホテルです。connais にそのまま un bon hôtel を続けます。"
    ],
    check: [
      "友人に駅の売店が何時に閉まるか知っているか尋ねます。",
      "Tu ___ à quelle heure le kiosque ferme ?",
      "sais",
      "connais",
      "知りたいのは売店そのものより、何時に閉まるかという情報です。à quelle heure に続く文の前に sais を置きます。"
    ]
  },
  {
    id: "grammar-2-infinitives",
    hint: "空欄の手前の動詞と次の原形をひとまとまりで思い出しましょう。間に前置詞が必要ですか。次の音は母音ですか？",
    title: "「泳ぎ方を習う」は apprendre à、それとも apprendre de？",
    recap: "「習う」なら apprendre à faire、「決める」なら décider de faire、「したい」なら vouloir faire。動詞と次の一語をセットで覚えましょう。",
    lead: "同じ nager（泳ぐ）でも、「泳ぎたい」「泳ぐと決めた」「泳ぎ方を習う」では、手前に来る言葉が変わります。どの形を使うかは、先に来る動詞とその意味が決め手です。",
    examples: [
      ["Je *veux nager*.","泳ぎたいです。","vouloir（〜したい）は不定詞を直接続けます。veux と nager の間に前置詞を入れません。"],
      ["J’ai *décidé de nager* tous les matins.","毎朝泳ぐことにしました。","décider de ＋ 不定詞で「〜すると決める」。décider が複合過去になっても de は残ります。"],
      ["J’*apprends à nager*.","泳ぎ方を習っています。","apprendre à ＋ 不定詞で、動作を身につけていると伝えます。今の目標は nager です。"]
    ],
    rule: "不定詞は parler、lire、partir など辞書に載っている形です。まず手前の動詞と一緒に à か de を覚え、その後ろに不定詞を置きます。de は母音や無音の h の前で d’ になります。à はそのままです。",
    forms: [
      ["à ＋ 不定詞","apprendre à（習う）／ réussir à（うまく〜できる）／ chercher à（〜しようとする）"],
      ["動き始めや心がけ","se mettre à（〜し始める）／ penser à（忘れず〜する）"],
      ["de ＋ 不定詞","décider de（決める）／ finir de（し終える）／ arrêter de（やめる）"],
      ["忘れる・避ける","oublier de（〜し忘れる）／ éviter de（〜するのを避ける）"],
      ["不定詞を直接続ける","vouloir（したい）／ pouvoir（できる）／ devoir（しなければならない）"]
    ],
    pitfall: "Je pense partir demain. は「明日出発するつもりです」。Pense à prendre ton billet. は「切符を持っていくのを忘れずに」。penser のように、à があるかどうかで意味が変わる動詞もあります。",
    task: [
      "友人と初めてマカロンを焼き、うまくできました。réussir と faire を使い「私たちはマカロン作りに成功しました」と言ってみましょう。",
      "Nous avons *réussi à faire* des macarons.",
      "réussir à の形を使います。réussir が複合過去の avons réussi になっても、後ろの à faire は変わりません。"
    ],
    check: [
      "図書館で、本を読み終えたことを伝えます。",
      "J’ai fini ___ lire ce livre.",
      "de",
      "à",
      "finir de ＋ 不定詞で「〜し終える」です。fini の後に de lire を置きます。"
    ]
  },
  {
    id: "grammar-2-which",
    hint: "尋ねたい物の名前をそのまま言うか、「どれ」で置き換えるかを確認。省いた名詞の性と数も形に反映します。",
    title: "「どの電車？」と「どれ？」はどう聞き分ける？",
    recap: "「どの電車に乗る？」は Tu prends quel train ? 電車の話なら Tu prends lequel ? とも聞けます。",
    lead: "駅で行き先の違う電車が並んでいます。何を選ぶのか名詞を添えて聞くなら quel train。相手と同じ電光掲示板を見ていて、電車のことだと分かるなら lequel だけで「どれ？」と聞けます。",
    examples: [
      ["Tu prends *quel train* ?","どの電車に乗るの？","train は男性単数。名詞の前に quel を置きます。"],
      ["Il y a deux trains. Tu prends *lequel* ?","電車が2本あるね。どちらに乗るの？","候補は2本でも、選ぶのは1本。un train の代わりなので男性単数の lequel です。"],
      ["Ces lignes vont au centre. *Lesquelles* passent par la gare ?","これらの路線は中心街に行きます。どれとどれが駅を通りますか？","ligne は女性名詞。複数の路線を尋ねるので lesquelles を使い、動詞も複数形 passent にします。"]
    ],
    rule: "まず、名詞を口に出すか、省いて「どれ」と言うかを決めます。次に、尋ねているものの性と数を確認します。quel と quelle は同じ音ですが、lequel と laquelle は最初の音でも区別できます。",
    forms: [
      ["男性単数","quel billet → lequel"],
      ["女性単数","quelle place → laquelle"],
      ["男性複数","quels billets → lesquels"],
      ["女性複数","quelles places → lesquelles"]
    ],
    pitfall: "「どの駅？」は quelle gare。「どの駅で？」なら à quelle gare、駅を繰り返さずに言うと à laquelle です。男性単数では à と lequel が縮まって auquel になります。",
    task: [
      "ショーケースの中にタルトが2つあります。「どっちがいい？」と Tu préfères… で聞いてみましょう。tarte は女性名詞です。",
      "Tu préfères *laquelle* ?",
      "選ぶのは une tarte。名詞を繰り返さないので laquelle を使います。名詞を入れるなら Tu préfères quelle tarte ? です。"
    ],
    check: [
      "いくつかある出口のうち、1つを選んでほしい場面です。",
      "Il y a trois sorties. On prend ___ ?",
      "laquelle",
      "quelle",
      "sortie は女性名詞。後ろに名詞を置かずに「どれ？」と聞くので laquelle です。"
    ]
  },
  {
    id: "grammar-3-conditional",
    hint: "丁寧なお願いや「もし〜なら」の結果に使う形です。単純未来の r までを残して、主語に合う半過去の語尾を足します。",
    title: "注文ではなぜ voudrais を使うの？",
    recap: "Je veux は希望を率直に伝える形。店で注文するときは Je voudrais… と言うと、響きが柔らかくなります。",
    lead: "同じ「欲しい」でも、友人に希望を伝えるときと、店員に頼むときでは言い方が変わります。条件法には、相手の都合に配慮して希望や提案を控えめに伝える働きがあります。",
    examples: [
      ["Moi, je *veux* un chocolat chaud.","私はホットチョコレートがいいです。","何を飲むか友人と相談しています。自分の希望をはっきり伝えるので、現在形を使います。"],
      ["Je *voudrais* un chocolat chaud, s’il vous plaît.","ホットチョコレートをお願いします。","店員に向かって注文しています。vouloir を条件法にすると、希望が丁寧な依頼として伝わります。"],
      ["*Pourriez-vous* me le servir sans sucre ?","砂糖を入れずに出していただけますか。","注文に一つお願いを添えます。pouvoir を条件法にして、対応してもらえるかを尋ねます。le は注文した飲み物を指します。"]
    ],
    rule: "条件法現在は、単純未来と同じ語幹に、半過去の語尾を付けます。je、tu、il、nous、vous、ils の順に -ais、-ais、-ait、-ions、-iez、-aient です。例えば pouvoir の未来形は vous pourrez なので、pourr- に -iez を付けると vous pourriez になります。",
    forms: [
      ["vouloir → voudr-","je voudrais ＋ 名詞・不定詞で、控えめな希望"],
      ["aimer → aimer-","j’aimerais ＋ 不定詞で「〜してみたいです」"],
      ["pouvoir → pourr-","on pourrait ＋ 不定詞で「〜するのはどうですか」"],
      ["devoir → devr-","tu devrais ＋ 不定詞で「〜したほうがいいですよ」"],
      ["avoir → aur-","j’aurais besoin de … で「〜が必要なのですが」"],
      ["être → ser-","ce serait bien で「そうなるといいですね」"]
    ],
    pitfall: "je prendrai は「私は〜にします」という未来形で、注文にも使えます。je prendrais bien は「〜にしたいな」という気持ちです。語尾の -ai と -ais は同じように発音する人もいるので、場面や前後の言葉にも注目します。",
    task: [
      "レストランで友人に「デザートを一つ分けるのはどう？」と提案してください。on、pouvoir、partager を使います。",
      "On *pourrait* partager un dessert ?",
      "on は「私たち」の意味でも、動詞は il と同じ形です。pourr- に -ait を付け、次の partager は不定詞のままにします。"
    ],
    check: [
      "私があなたの立場なら、もっと早い列車に乗ります。",
      "À ta place, je ___ un train plus tôt.",
      "prendrais",
      "prendrai",
      "相手の立場に自分を置いて助言するので条件法を使います。未来形 prendrai とのつづりの違いは、最後の s です。"
    ]
  },
  {
    id: "grammar-3-subjunctive",
    hint: "que の前に願いや感情、必要性を表す言葉があれば、接続法を考えます。どの主語に合わせるかは que の後ろに注目。",
    title: "「君が来る」は viens？ viennes？",
    recap: "知っている事実なら Je sais que tu viens. 願いなら Je voudrais que tu viennes.",
    lead: "「来る」という動作が同じでも、来ると知っているのか、来てほしいのかで形が変わります。que の前の言葉が、後ろの動詞を選ぶ手がかりです。",
    examples: [
      ["Je sais que tu *viens* demain.","明日来ることは知っています。","知っている予定を伝えるので、直説法の現在形 viens を使います。"],
      ["Je voudrais que tu *viennes* demain.","明日来てくれるといいのですが。","話し手が相手に望む行動です。voudrais は条件法、願いの中身を表す viennes は接続法です。"],
      ["Ça me fait plaisir que tu *viennes* demain.","明日来てくれるのがうれしいです。","来ることが決まっていても、喜びを伝えるこの表現では接続法を使います。"]
    ],
    rule: "接続法現在は、多くの動詞で直説法現在の ils 形から -ent を取り、je、tu、il、ils にそれぞれ -e、-es、-e、-ent を付けます。nous、vous では直説法現在の nous 形から -ons を取り、-ions、-iez を付けます。venir なら ils viennent と nous venons が手がかりです。",
    forms: [
      ["venir","que tu viennes ／ que nous venions"],
      ["il faut que …（必要）","il faut que vous fassiez attention"],
      ["vouloir que …（願い）","je veux que tu sois là"],
      ["avoir peur que …（心配）","j’ai peur qu’il ait froid"],
      ["être content que …（喜び）","je suis content que tu puisses venir"],
      ["bien que …（〜だけれど）","bien qu’il pleuve"]
    ],
    pitfall: "「私が行きたい」は Je veux partir. と言います。望む人と行く人が同じなら、vouloir の後ろに不定詞を置きます。「君に行ってほしい」なら Je veux que tu partes. と、行く人を明示します。",
    task: [
      "明日は早い電車に乗ります。「私たちは朝6時に出発しなければなりません」と、Il faut que、nous、partir を使って伝えてください。",
      "Il faut que nous *partions* à six heures du matin.",
      "必要を表す Il faut que の後ろです。nous partons の -ons を -ions に替えると partions になります。"
    ],
    check: [
      "皆さんは正午前にはここにいる必要があります。",
      "Il faut que vous ___ ici avant midi.",
      "soyez",
      "êtes",
      "必要性を表す il faut que の後は接続法です。être の主語が vous なので soyez を使います。êtes は直説法の現在形です。"
    ]
  },
  {
    id: "grammar-3-relative",
    hint: "空欄の前の名詞を後ろの文に戻しましょう。主語、直接目的語、de の後ろの語、場所や時を表す語のどれですか？",
    title: "「私が乗る列車」は qui？ que？",
    recap: "列車が着くなら le train qui arrive。私が乗る列車なら le train que je prends です。",
    lead: "日本語では名詞の前に説明を置きますが、フランス語では le train と言ってから列車の説明を続けます。その説明を一度独立した文に戻すと、どの関係代名詞を使うかが分かります。",
    examples: [
      ["Voilà le train *qui* va à Caen.","あれがカーン行きの列車です。","Le train va à Caen. の主語 le train が qui になります。物が主語のときにも qui を使います。"],
      ["Voilà le train *que* je prends tous les matins.","あれが私が毎朝乗る列車です。","Je prends le train. の主語は je です。prendre は前置詞なしで le train を取るので、直接目的語の que を選びます。"],
      ["Voilà le train *dont* je t’ai parlé.","あれがこの前あなたに話した列車です。","Je t’ai parlé de ce train. に戻すと de が現れます。de ce train 全体を dont で受けます。"]
    ],
    rule: "説明したい名詞を後ろの文に戻し、「何が」「何を」「何について」「どこで・いつ」に当たるかを確認します。日本語の「に」だけでは決められません。例えば「列車に乗る」は prendre le train、「列車に乗り込む」は monter dans le train です。",
    forms: [
      ["主語 → qui","le train qui arrive（到着する列車）"],
      ["直接目的語 → que","le train qu’elle prend（彼女が乗る列車）"],
      ["de を伴う補語 → dont","le billet dont j’ai besoin（私に必要な切符）"],
      ["場所 → où","la gare où on se retrouve（待ち合わせる駅）"],
      ["時 → où","le jour où on part（出発する日）"]
    ],
    pitfall: "場所の名前でも、visiter la ville のように直接目的語なら la ville que je visite です。habiter dans cette ville の「その町で」に当たるなら la ville où j’habite です。母音の前で que は qu’ になりますが、qui arrive の i は残ります。",
    task: [
      "Voici les photos. と J’ai pris ces photos à Caen. をつなぎ、「これがカーンで撮った写真です」と言ってください。",
      "Voici les photos *que* j’ai *prises* à Caen.",
      "prendre の直接目的語 les photos を que で受けます。avoir を使う複合過去で直接目的語が前に出たので、過去分詞 pris を女性複数の prises にします。"
    ],
    check: [
      "これが私に必要な書類です。",
      "Voici le document ___ j’ai besoin.",
      "dont",
      "que",
      "元の文は J’ai besoin de ce document. です。avoir besoin de の de を含めて受けるので dont を使います。"
    ]
  },
  {
    id: "grammar-3-passive",
    hint: "「誰が何をする」に戻して、動作を受ける側を探しましょう。être と過去分詞を使うときは、その人や物に形を合わせます。",
    title: "「橋が造られた」の été は何の形？",
    recap: "La passerelle a été construite. の最後の e は、主語の「橋」が女性名詞だからです。",
    lead: "誰が工事をしたかより、橋にどんなことが起きたかを説明したいときは、橋を主語にできます。受け身の時制を決めるのは être です。",
    examples: [
      ["La ville *a construit* cette passerelle en 2020.","市は2020年にこの歩道橋を造りました。","工事の主体である市から話を始めています。cette passerelle は construire の直接目的語です。"],
      ["Cette passerelle *a été construite* en 2020.","この歩道橋は2020年に造られました。","歩道橋の歴史を説明しています。être の複合過去 a été に、女性単数の construite を続けます。"],
      ["Cette passerelle *sera rénovée* l’an prochain.","この歩道橋は来年改修されます。","これからの工事なので、être を未来形 sera にします。過去分詞 rénovée は歩道橋に合わせます。"]
    ],
    rule: "能動文の直接目的語を主語に移し、元の動詞と同じ時制の être に、元の動詞の過去分詞を続けます。過去分詞の性と数は新しい主語に合わせます。動作をした人や組織を示すときは、文末に par la ville のように付けます。",
    forms: [
      ["現在","la passerelle est rénovée（改修されます）"],
      ["複合過去","la passerelle a été rénovée（改修されました）"],
      ["単純未来","la passerelle sera rénovée（改修される予定です）"],
      ["複数の主語","les passerelles ont été rénovées"],
      ["感情を表す動詞の例","elle est aimée de tous（皆に愛されています）"]
    ],
    pitfall: "La porte est fermée. は「扉は閉まっています」という状態にも読めます。「何時に閉められたか」を伝えるなら La porte a été fermée à six heures. と言えます。複合過去でも été に女性形の e は付きません。",
    task: [
      "美術館の案内で「この2枚の絵は昨年修復されました」と説明します。ces deux peintures、restaurer、l’année dernière を使ってください。",
      "Ces deux peintures *ont été restaurées* l’année dernière.",
      "peintures は女性複数です。être の複合過去を ont été とし、restauré に -es を付けます。修復した人の名前は省けます。"
    ],
    check: [
      "この写真はすべて1998年に撮影されました。",
      "Toutes ces photos ont été ___ en 1998.",
      "prises",
      "pris",
      "受動態では、撮影されたものが主語です。été の後の過去分詞は、女性複数の toutes ces photos に合わせて prises になります。"
    ]
  },
  {
    id: "grammar-3-gerund",
    hint: "「〜しながら」なら en と現在分詞を使います。多くの動詞では現在形の nous の -ons を -ant に替えます。",
    title: "「〜しながら」の en はいつ必要？",
    recap: "料理しながらラジオを聞くときは en préparant le dîner。料理する人と聞く人は同じです。",
    lead: "一人が二つのことを同時にするときは、主な動作を普通の文にして、もう一方を en と現在分詞で添えます。文脈によっては「〜することで」「〜したとき」と訳すほうが自然です。",
    examples: [
      ["Lina écoute la radio *en préparant* le dîner.","リナは夕食を作りながらラジオを聞きます。","聞く人も料理する人もリナです。ラジオを聞いている間の動作を添えています。"],
      ["Lina apprend le français *en écoutant* la radio.","リナはラジオを聞いてフランス語を学んでいます。","ここでは「どうやって学ぶのか」に答えています。同じ形で手段も表せます。"],
      ["*Ayant terminé* le dîner, Lina a éteint la radio.","夕食を終えて、リナはラジオを消しました。","夕食を終えたのが先です。書き言葉では、avoir の現在分詞 ayant に過去分詞を続けて、先に済んだことを示せます。"]
    ],
    rule: "直説法現在の nous 形から -ons を取り、-ant を付けると現在分詞ができます。前に en を置いた形がジェロンディフです。人称や性・数で語尾は変わりません。代名詞があれば en me voyant（私を見たとき）のように en と現在分詞の間に入れます。",
    forms: [
      ["nous lisons","en lisant（読みながら）"],
      ["nous faisons","en faisant（〜することで）"],
      ["nous arrivons","en arrivant（着いたときに）"],
      ["être ／ avoir ／ savoir","étant ／ ayant ／ sachant（不規則な現在分詞）"],
      ["理由を添える現在分詞","Étant malade, elle est restée chez elle.（体調が悪く、家にいました）"]
    ],
    pitfall: "「私が駅に着くと、列車が出ました」では、着くのは私、出るのは列車です。En arrivant à la gare, le train… と始めると、駅に着くのも列車と読まれます。Quand je suis arrivé à la gare, le train est parti. と主語を二つ示します。",
    task: [
      "友人に「駅に着いたらメッセージを送って」と頼んでください。arriver à la gare と Envoie-moi un message. を一文にします。",
      "*En arrivant* à la gare, envoie-moi un message.",
      "命令文では tu が省略されています。駅に着くのもメッセージを送るのも同じ相手なので、en arrivant が使えます。"
    ],
    check: [
      "この道を進めば、海岸に出ます。",
      "En ___ ce chemin, vous arriverez à la plage.",
      "suivant",
      "suivez",
      "海岸に着く方法を en ＋ 現在分詞で示します。suivre の nous suivons から -ons を取って -ant をつけると suivant です。"
    ]
  },
  {
    id: "grammar-3-pluperfect",
    hint: "先に起きたことをいったん複合過去で言ってみましょう。その助動詞だけを、主語に合わせて半過去に替えます。",
    title: "「着いたら、もう出ていた」はどう言う？",
    recap: "駅に着いたとき、列車が出るところなら partait、先に出てしまっていたなら était déjà parti です。",
    lead: "過去のある時点を基準に、それより前に済んでいたことを大過去で示します。何年も前か、ほんの数秒前かは関係ありません。",
    examples: [
      ["Quand Léa est arrivée à la gare, le train *partait*.","レアが駅に着いたとき、列車はちょうど出るところでした。","到着した瞬間の様子を描くので、半過去を使います。発車の途中に目を向けています。"],
      ["Quand Léa est arrivée à la gare, le train *était déjà parti*.","レアが駅に着いたとき、列車はもう出ていました。","レアの到着より前に発車は終わっています。partir は複合過去で être を使うので、大過去でも être を使います。"],
      ["Léa *avait acheté* son billet la veille.","レアは前日に切符を買ってありました。","駅に着いた時点からさらにさかのぼって、すでに済ませていた準備を説明しています。"]
    ],
    rule: "まず複合過去を作り、助動詞の avoir または être だけを半過去に替えます。elle a acheté は elle avait acheté、elle est partie は elle était partie です。déjà は普通、助動詞と過去分詞の間に置きます。表の動詞は左から avoir、être の順です。",
    forms: [
      ["je ／ tu","avais ／ étais"],
      ["il ／ elle ／ on","avait ／ était"],
      ["nous","avions ／ étions"],
      ["vous","aviez ／ étiez"],
      ["ils ／ elles","avaient ／ étaient"]
    ],
    pitfall: "二つの出来事を起きた順に話すだけなら、Le train est parti, puis Léa est arrivée. と複合過去を二つ使えます。大過去が役立つのは、到着の話をしてから、先に起きた発車を振り返るときです。",
    task: [
      "ホテルで友人たちとすれ違いました。「私が電話したとき、彼女たちはもう出発していました」と、quand、appeler、partir を使って言ってください。",
      "Quand j’ai appelé, elles *étaient déjà parties*.",
      "電話をした時点が基準です。先に起きた出発を大過去にし、主語 elles に合わせて過去分詞を parties とします。"
    ],
    check: [
      "私がドアを開けたときには、お客さんたちはもう帰っていました。",
      "Quand j’ai ouvert la porte, les invités ___ déjà partis.",
      "étaient",
      "sont",
      "ドアを開けるより前に、帰る動作が完了しています。partir の助動詞 être を半過去の étaient にし、大過去を作ります。"
    ]
  },
  {
    id: "grammar-3-si",
    hint: "空欄は si で始まる条件の中ですか、結果の中ですか。もう一方の動詞から、現実の予定か仮の話かを考えましょう。",
    title: "「時間があったら」は si j’ai？ si j’avais？",
    recap: "時間が取れそうなら si j’ai le temps、今は難しいと感じるなら si j’avais le temps です。",
    lead: "この先の予定を決めるのか、実現しそうにないことを想像するのか、過去を振り返るのか。日本語の「〜たら」だけでは見えにくい違いを、フランス語では二つの動詞の組み合わせで表せます。",
    examples: [
      ["Si *j’ai* le temps demain, *j’irai* au Louvre.","明日時間があれば、ルーヴルに行きます。","時間が取れる可能性を見込んでいます。明日の話でも、条件を表す si の中は現在形です。"],
      ["Si *j’avais* le temps, *j’irais* au Louvre.","時間があれば、ルーヴルに行くのですが。","今は忙しくて難しいので、時間があると仮定しています。半過去の avais で、現実から少し距離を置きます。"],
      ["Si *j’avais eu* le temps hier, *je serais allée* au Louvre.","昨日時間があったら、ルーヴルに行ったのに。","昨日は時間が取れず、行けませんでした。話し手が女性なので、aller の過去分詞は allée です。"]
    ],
    rule: "まず si の中で条件を示し、もう一方で結果を述べます。実現の見込みがある条件なら si の中を現在形にします。今やこれからのことを仮に想像するなら半過去、過去をやり直す想像なら大過去が基本です。条件を文の後ろに置いても組み合わせは変わりません。",
    forms: [
      ["si ＋ 現在形","予定は単純未来、今の判断は現在形、頼み事は命令形"],
      ["si ＋ 半過去","仮の結果は条件法現在（je ferais）"],
      ["si ＋ 大過去","過去の仮の結果は条件法過去（j’aurais fait）"],
      ["条件法過去の作り方","avoir または être の条件法現在 ＋ 過去分詞"]
    ],
    pitfall: "条件の「もし〜なら」は Si tu viens, je resterai. と言います。si の直後を未来形にする Je ne sais pas si tu viendras. は「君が来るかどうか分かりません」という別の用法です。",
    task: [
      "先週の公演は満席でした。「もっと早く予約していたら、席が取れたのに」と nous、réserver、avoir des places を使ってください。",
      "Si nous *avions réservé* plus tôt, nous *aurions eu* des places.",
      "予約する機会はもう過ぎたので、条件は大過去の avions réservé です。結果の avoir を条件法過去にすると、助動詞 aurions と過去分詞 eu が並びます。"
    ],
    check: [
      "今は車がありません。もし車があれば、私たちは海へ行くのに。",
      "Si nous ___ une voiture, nous irions à la mer.",
      "avions",
      "aurions",
      "今の事実に反する仮定では、si の後に半過去の avions を置きます。条件法は、仮定の結果を表す irions のほうに使います。"
    ]
  },
  {
    id: "grammar-3-reported",
    hint: "元の言葉をかぎかっこに戻してみましょう。質問か発言か、話した時点と比べていつの出来事かが手がかりです。",
    title: "「来ると言っていた」はなぜ viendrait？",
    recap: "「彼女は来る」は elle viendra。過去の発言時点から見た未来なら elle viendrait です。",
    lead: "人の発言を後から伝えるときは、発言した時点を基準にします。その人にとってこれからの出来事なら、条件法で「過去から見た未来」を表せます。",
    examples: [
      ["Léa dit *qu’elle viendra demain*.","レアは明日来ると言っています。","レアの返事をその場で伝えています。伝える側にとっても明日のことなので、未来形と demain が使えます。"],
      ["Léa a dit *qu’elle viendrait le lendemain*.","レアは翌日来ると言っていました。","後日、当時のやりとりを振り返っています。来るのは発言より後なので viendrait、発言の次の日は le lendemain です。"],
      ["Léa m’a demandé *si je viendrais* aussi.","レアは私も来るかどうか尋ねました。","「あなたも来ますか」という質問を伝えます。聞かれたのは私なので、元の質問の tu は報告では je になります。"]
    ],
    rule: "発言は dire que、はい・いいえで答える質問は demander si でつなぎます。「どこ」「いつ」などを聞く質問は où、quand を残します。伝える動詞が過去形なら、発言と同時・後・前のどれかを考え、必要に応じて人称と日時も直します。",
    forms: [
      ["同時のこと","je suis → elle a dit qu’elle était …"],
      ["後のこと","je viendrai → elle a dit qu’elle viendrait"],
      ["すでに済んだこと","j’ai réservé → elle a dit qu’elle avait réservé"],
      ["場所を尋ねる","Où habites-tu ? → Elle me demande où j’habite."],
      ["何を、と尋ねる","Que veux-tu ? → Elle me demande ce que je veux."],
      ["行動を頼む","Viens ! → Elle m’a demandé de venir."]
    ],
    pitfall: "間接疑問では Où habites-tu ? の倒置を引き継がず、Je sais où tu habites. の語順にします。また、発言から日付が変わっていなければ demain のままでも自然です。実際にどの日を指すかで選びます。",
    task: [
      "先週、ノアが「もう部屋を予約したよ」と言いました。J’ai déjà réservé la chambre. を、Noé a dit que で始めて伝え直してください。",
      "Noé a dit *qu’il avait déjà réservé* la chambre.",
      "ノア本人の je を il に替え、que と合わせて qu’il にします。予約は発言より前なので、a réservé を大過去の avait réservé にします。"
    ],
    check: [
      "2010年にニナは、翌年引っ越すと発表しました。",
      "En 2010, Nina a annoncé qu’elle ___ l’année suivante.",
      "déménagerait",
      "déménagera",
      "引っ越しは2010年の発表より後の出来事です。過去の発言時点から見た未来を、条件法現在の déménagerait で表します。"
    ]
  },
  {
    id: "grammar-3-causative",
    hint: "誰かに行動を起こさせますか、本人の好きにさせますか。動詞が二つ続くときは、実際の動作を表す方が原形です。",
    title: "「自転車を直した」のは自分？ 修理店？",
    recap: "自分で直したら J’ai réparé mon vélo. 修理に出したら J’ai fait réparer mon vélo.",
    lead: "日本語では修理店に頼んだ場合も「自転車を直した」と言えます。フランス語では、誰が実際に作業したのかを考えて、動詞の前に faire を置くかどうかを決めます。",
    examples: [
      ["J’ai *réparé* mon vélo.","自分で自転車を直しました。","話し手が工具を使って修理したので、réparer をそのまま複合過去にします。"],
      ["J’ai *fait réparer* mon vélo.","自転車を修理してもらいました。","修理したのは別の人です。話し手は修理を手配しました。頼んだ相手を言わなくても伝わります。"],
      ["J’ai *laissé* mon petit frère *réparer* mon vélo.","弟に自転車を直させてあげました。","自分でやってみたいという弟の希望を受け入れた場面です。誰かがするのを許すときは laisser を使います。"]
    ],
    rule: "「人に〜させる、〜してもらう」は faire ＋ 不定詞、「人が〜するのを許す」は laisser ＋ 人 ＋ 不定詞が基本です。時制や人称で変えるのは faire や laisser です。人を me、te、nous などで表すときは Tu me fais rire. のように活用した動詞の前に置きます。",
    forms: [
      ["faire réparer un vélo","自転車を修理してもらう"],
      ["se faire couper les cheveux","人に髪を切ってもらう"],
      ["Ce film m’a fait pleurer.","この映画を見て泣きました。"],
      ["Laissez-moi vous aider.","お手伝いさせてください。"],
      ["laisser reposer la pâte","生地を休ませる"]
    ],
    pitfall: "不定詞がすぐ後ろに続く fait は、前に女性名詞や複数の目的語があっても変化しません。「修理してもらった車」は la voiture que j’ai fait réparer です。自分で直したなら la voiture que j’ai réparée になります。",
    task: [
      "明日、美容院で髪を切ってもらう予定です。Je vais で始め、se faire と couper les cheveux を使ってください。",
      "Demain, je vais *me faire couper* les cheveux.",
      "近い未来を表す vais の後ろでは faire も couper も不定詞です。自分の髪なので、se を主語 je に合わせて me に替えます。"
    ],
    check: [
      "私たちが業者に交換してもらった窓は、どれもしっかり閉まります。",
      "Les fenêtres que nous avons ___ remplacer ferment bien.",
      "fait",
      "faites",
      "使役の fait に不定詞 remplacer が続くので、前に女性複数の les fenêtres を受ける que があっても fait は変化しません。"
    ]
  },
  {
    id: "grammar-3-emphasis",
    hint: "強調を外して普通の語順に戻すと、何が主語になりますか。短い返事では、前の文の内容全体を一語で受けられます。",
    title: "「予約したのは私」は qui？ que？",
    recap: "「予約したのは私」は C’est moi qui ai réservé. qui の後の動詞は moi に合わせて ai です。",
    lead: "「誰が予約したの？」「何を予約したの？」では、同じ出来事でも答えたい部分が違います。フランス語では c’est の直後にその部分を置いて強調できます。",
    examples: [
      ["*C’est moi qui* ai réservé la table.","テーブルを予約したのは私です。","J’ai réservé la table. の主語 je を強調しています。強調するときの形は moi で、その後ろは qui です。"],
      ["*C’est cette table que* j’ai réservée.","私が予約したのはこのテーブルです。","強調するのは「何を」に当たる cette table です。que を使い、前に出た女性単数の目的語に合わせて réservée とします。"],
      ["*C’est pour ce soir que* j’ai réservé.","予約したのは今晩の分です。","いつの分かを訂正しています。pour ce soir を前置詞ごと c’est の後ろに置きます。"]
    ],
    rule: "まず普通の語順の文を作り、強調したい部分を c’est の後ろに移します。その部分が主語なら qui、それ以外なら que を続けます。「私が〜するのは」と説明から入りたいときは、ce qui や ce que で文を始め、答えを c’est の後ろに置けます。",
    forms: [
      ["C’est toi qui décides.","決めるのはあなたです。"],
      ["Ce qui me plaît, c’est la vue.","気に入ったのは眺めです。眺めが plaire の主語です。"],
      ["Ce que je veux, c’est du calme.","欲しいのは静かな環境です。求めるものが vouloir の目的語です。"],
      ["Voilà ce dont j’ai besoin.","これが私に必要なものです。avoir besoin de の de を含めて dont で受けます。"],
      ["Je le sais.","そのことは知っています。le で前に出た内容を受けます。"],
      ["Ce n’est que le début.","まだ始まりにすぎません。ne … que は「〜だけ」です。"]
    ],
    pitfall: "C’est moi qui ai réservé. の ai は、元の J’ai réservé. と同じです。qui の後ろをすべて三人称にしてしまうと、moi や toi を強調するときに人称が合いません。",
    task: [
      "「今度はあなたがレストランを選ぶ番です」と友人に言います。Cette fois, tu choisis le restaurant. の tu を強調してください。",
      "Cette fois, *c’est toi qui choisis* le restaurant.",
      "tu を強調形 toi に替えます。選ぶのは相手なので、qui の後ろは tu choisis と同じ二人称単数の choisis です。"
    ],
    check: [
      "切符を買ったのは私たちです。",
      "C’est nous qui ___ les billets.",
      "avons acheté",
      "a acheté",
      "強調する前の文は Nous avons acheté les billets. です。qui が受けているのは nous なので、助動詞は avons のままです。"
    ]
  },
  {
    id: "grammar-3-demonstrative-pronouns",
    hint: "「それ」の代わりに、前に出た名詞をもう一度読んでみましょう。その名詞の性と数が、指し示す語の形を決めます。",
    title: "「このパン」と「こっちの」はどう言い分ける？",
    recap: "ce pain は「このパン」。パンと分かっているときは、celui-ci だけで「こちらの」と指せます。",
    lead: "パン屋さんで二つのパンを見比べているとします。「このパン」と名詞まで言うか、「こっちの」と指すかで、使う言葉が変わります。指示代名詞は、何を選んでいるかが相手にも分かるときに便利です。",
    examples: [
      ["Je prends *ce pain*.","このパンをください。","pain という名詞を言うので、その前に置くのは指示形容詞 ce です。"],
      ["Je prends *celui-ci*.","こっちのをください。","男性単数の pain を繰り返さず、celui に -ci を付けて手元の一つを指します。"],
      ["Je préfère *celui qui a des noix*.","クルミが入っているほうが好きです。","「どんなパン？」に答える部分を qui でつなげば、指をささなくても選べます。"]
    ],
    rule: "指す物をフランス語で言ってみて、その名詞の性と数に合わせます。次に、どれかを特定する言葉を続けます。-ci と -là で二つを対比したり、de で持ち主や出所を示したり、qui や que で特徴を説明したりできます。",
    forms: [
      ["男性単数　celui","le vélo → celui de Paul（ポールの自転車）"],
      ["女性単数　celle","la clé → celle du garage（車庫の鍵）"],
      ["男性複数　ceux","les gants → ceux-ci（こちらの手袋）"],
      ["女性複数　celles","les fleurs → celles que tu aimes（君が好きな花）"]
    ],
    pitfall: "celui de Léa と celle de Léa はどちらも「レアのもの」と訳せます。形を決めるのは持ち主の性別ではなく、指している物。レアの本なら celui de Léa、レアの時計なら celle de Léa です。",
    task: [
      "二つのスーツケース（valise）を見て「私のは赤いタグが付いているほうです」と伝えてください。La mienne, c’est … と une étiquette rouge を使います。",
      "La mienne, c’est *celle qui a une étiquette rouge*.",
      "valise は女性単数。タグが付いているのはスーツケース自身なので、celle の後ろには主語になる qui を置きます。"
    ],
    check: [
      "たくさんの写真を一緒に見て「ここにある写真のうち、海の写真が大好き」と言います。",
      "Parmi ces photos, j’adore ___ de la mer.",
      "celles",
      "ceux",
      "photo は女性名詞です。複数の photos を受けるので celles を選びます。ceux は男性複数の形です。"
    ]
  },
  {
    id: "grammar-3-possessive-pronouns",
    hint: "「誰の」と「何」を分けてみましょう。持ち主から語のグループを選び、持ち物の性と数から冠詞と語尾を絞ります。",
    title: "忘れ物の傘に「私のです」と答えるには？",
    recap: "「私の」は、傘なら le mien、上着なら la mienne。持ち主が同じでも、指す物に合わせて形を変えます。",
    lead: "カフェの店員が傘を差し出して「あなたのですか？」と聞きます。Oui, c’est le mien. と答えれば、parapluie を繰り返さずに「はい、私のです」と言えます。",
    examples: [
      ["Ce parapluie, c’est *le mien*.","この傘は私のです。","mon parapluie の代わりです。男性単数の parapluie に合わせます。"],
      ["Cette veste, c’est *la mienne*.","この上着は私のです。","同じ人の持ち物でも、veste は女性単数なので la mienne に変わります。"],
      ["Nos places sont ici. Où sont *les vôtres* ?","私たちの席はここです。皆さんの席はどこですか？","vos places の代わりが les vôtres。席が複数なので les と語尾の s が必要です。"]
    ],
    rule: "先に「誰のものか」でグループを選び、次に「何を指すか」で性と数を決めます。表は男性単数・女性単数・男性複数・女性複数の順です。私たちのもの、あなたのもの、彼らのものを指すときは、複数形が男女で共通です。",
    forms: [
      ["私の","le mien / la mienne / les miens / les miennes"],
      ["君の","le tien / la tienne / les tiens / les tiennes"],
      ["彼・彼女の","le sien / la sienne / les siens / les siennes"],
      ["私たちの","le nôtre / la nôtre / 複数は les nôtres"],
      ["あなたの・皆さんの","le vôtre / la vôtre / 複数は les vôtres"],
      ["彼ら・彼女たちの","le leur / la leur / 複数は les leurs"]
    ],
    pitfall: "名詞の前では notre voiture。voiture を繰り返さないときは la nôtre と、冠詞と ô の記号が必要です。前置詞があれば à と le は au に、de と le は du に縮まります。",
    task: [
      "友達がサンドイッチを探しています。「君のはテーブルの上だよ」と、sandwich を繰り返さずに言ってください。",
      "*Le tien* est sur la table.",
      "un sandwich は男性単数です。相手に tu で話しかけているので le tien を選びます。"
    ],
    check: [
      "レアと私はそれぞれ自転車を持っています。「私のは青で、彼女のは赤です」と言います。",
      "Mon vélo est bleu et ___ est rouge.",
      "le sien",
      "la sienne",
      "持ち主がレアでも、置き換えるのは男性単数の son vélo です。le sien が合います。"
    ]
  },
  {
    id: "grammar-3-pronoun-order",
    hint: "動詞の前では「私に・君に」は le, la, les より前、「彼に・彼女に」はその後です。数量を受ける en は最後です。",
    title: "「それを君に」と「それを彼に」で順番が変わる？",
    recap: "君に渡すなら Je te le donne. 彼に渡すなら Je le lui donne. と代名詞の順が変わります。",
    lead: "同じ切符を手渡すときも、受け取るのが目の前の相手か、話題に出た別の人かで、二つの代名詞の並びが変わります。まず「何を」「誰に」を切り分けましょう。",
    examples: [
      ["Je *te le* donne.","それを君にあげます。","le billet を le に、君に当たる部分を te にします。te が le より先です。"],
      ["Je *le lui* donne.","それを彼にあげます。","切符は同じ le でも、受け手が à Paul なら lui。今度は le を先に置きます。"],
      ["Je ne *le lui* donne pas.","それを彼にはあげません。","否定文でも le lui の順は同じです。代名詞と動詞をまとめて ne と pas で挟みます。"]
    ],
    rule: "ふつうの文では、使いたい代名詞だけを表の上から順に拾って動詞の前に置きます。複合過去では助動詞の前に置きます。Je vais le lui donner. のように、不定詞 donner にかかる二つは、その不定詞の直前に置きます。",
    forms: [
      ["① me, te, se, nous, vous","Elle me la montre.（彼女は私にそれを見せます）"],
      ["② le, la, les","Je les leur prête.（私は彼らにそれらを貸します）"],
      ["③ lui, leur","Tu lui en parles.（君はそのことを彼に話します）"],
      ["④ y → ⑤ en","Il y en a deux.（そこに二つあります）"]
    ],
    pitfall: "肯定の命令では動詞の後ろにハイフンでつなぎます。「それを私に見せて」は Montre-le-moi. です。禁止なら動詞の前に戻り、Ne me le montre pas. と言います。",
    task: [
      "写真（la photo）について、友人たちに「明日、それをあなたたちに見せます」と言います。montrer の単純未来と demain を使ってください。",
      "Je *vous la* montrerai demain.",
      "「あなたたちに」は vous、「写真を」は la。vous が先で、二つとも montrerai の前です。"
    ],
    check: [
      "その地図（le plan）を係の人たちに渡します。「彼らにそれを渡します」と言ってください。",
      "Je ___ donne.",
      "le leur",
      "leur le",
      "地図一枚が le、受け手の複数の人が leur。le は leur より先に置きます。"
    ]
  },
  {
    id: "grammar-3-past-conditional",
    hint: "過去をやり直す想像です。si の中の条件は大過去。結果の方は、複合過去の助動詞を条件法現在に替えましょう。",
    title: "「もう少し早く出ていたら、間に合ったのに」は？",
    recap: "「乗れたのに」は j’aurais pu prendre le train。実現しなかった過去の可能性を条件法過去で振り返ります。",
    lead: "駅に着くと、列車はもう出た後。実際に起きたことと、別の選択をしていたら起きたかもしれないことを、同じ動詞で言い比べてみましょう。",
    examples: [
      ["J’*ai pris* le train suivant.","次の列車に乗りました。","実際に乗った列車を伝える複合過去です。"],
      ["Avec cinq minutes de plus, j’*aurais pris* le premier train.","あと5分あったら、最初の列車に乗っていたのに。","最初の列車には乗れませんでした。avoir を条件法現在にして、実現しなかった結果を描きます。"],
      ["Si j’avais quitté la maison plus tôt, je *serais arrivé* à temps.","もっと早く家を出ていたら、時間に間に合ったのに。","家を出るのが遅かった男性の言葉。arriver は être と組むので serais arrivé です。"]
    ],
    rule: "条件法過去は avoir または être の条件法現在に過去分詞を続けます。助動詞の選び方と過去分詞の一致は複合過去と同じです。過去の事実に反する条件を si で述べるときは、条件の側を大過去、そのとき起こり得た結果を条件法過去にします。",
    forms: [
      ["avoir を使う動詞","j’aurais choisi ／ nous aurions choisi（選んでいただろう）"],
      ["être を使う動詞","elle serait partie ／ ils seraient partis（出発していただろう）"],
      ["条件 → 結果","Si j’avais su, je serais restée.（知っていたら残ったのに、と女性が言う場合）"],
      ["過去の後悔","J’aurais dû vérifier.（確認すべきだった）"]
    ],
    pitfall: "過去の仮定では、si j’aurais su とせず si j’avais su と言います。また、条件法過去は仮定以外にも使います。J’aurais aimé venir. は、来られなかった残念な気持ちも伝えられる言い方です。",
    task: [
      "女性の友人が「バスを逃さなかったら時間どおり着いたのに」と言います。Si je n’avais pas raté le bus, … に arriver と à l’heure を続けてください。",
      "Si je n’avais pas raté le bus, je *serais arrivée* à l’heure.",
      "条件は大過去で示されています。結果の arriver は être と組み、話している女性に合わせて arrivée と書きます。"
    ],
    check: [
      "予約を忘れて席が取れず、「前もって予約しておくべきだった」と後悔しています。",
      "J’___ réserver à l’avance.",
      "aurais dû",
      "aurai dû",
      "過去の後悔は j’aurais dû ＋ 不定詞です。aurai は単純未来の形で、ここでは使いません。"
    ]
  },
  {
    id: "grammar-3-past-subjunctive",
    hint: "気持ちを抱いたとき、動作はもう済んでいます。複合過去で使う助動詞を選び、que の後の主語に合わせて接続法にします。",
    title: "「来てくれてうれしい」は、来る前と後でどう変わる？",
    recap: "来てくれるのがうれしいなら que tu viennes。男性一人がもう来てくれたなら que tu sois venu。",
    lead: "友人の訪問を楽しみにする気持ちも、会いに来てくれた喜びも、Ça me fait plaisir que … で伝えられます。訪問がもう実現したかどうかを、後ろの動詞で示してみましょう。",
    examples: [
      ["Ça me fait plaisir que tu *viennes* ce week-end.","今週末に来てくれるのがうれしいよ。","週末の訪問を今から喜んでいます。これから起きることなので接続法現在です。"],
      ["Ça me fait plaisir que tu *sois venu* hier.","昨日来てくれてうれしいよ。","訪問はもう済みました。相手が男性一人なら、être の接続法現在 sois に venu を続けます。"],
      ["Ça me fait plaisir que tu *aies aimé* la ville.","この街を気に入ってくれてうれしいよ。","滞在後に感想を聞いた場面です。aimer の助動詞は avoir なので、tu に合わせた aies と aimé を使います。"]
    ],
    rule: "まず、感情や疑いなどを表す言い方が接続法を求めるかを見ます。次に、その気持ちを抱いた時点で、話題の動作がすでに済んでいるかを考えます。先に済んだことを表す接続法過去は、助動詞の接続法現在と過去分詞を組み合わせます。",
    forms: [
      ["avoir の接続法現在","j’aie, tu aies, il ait, nous ayons, vous ayez, ils aient"],
      ["être の接続法現在","je sois, tu sois, elle soit, nous soyons, vous soyez, elles soient"],
      ["avoir ＋ 過去分詞","que vous ayez compris（皆さんが理解したこと）"],
      ["être ＋ 過去分詞","qu’elles soient venues（彼女たちが来たこと）"]
    ],
    pitfall: "主節が過去形でも、自動的に接続法過去にはなりません。J’étais ravi que tu sois là. は、私が喜んでいたそのとき、君もそこにいたという意味です。sois は être の接続法現在です。",
    task: [
      "「彼女が無事に着いて安心しました」と言ってください。女性の話し手として Je suis rassurée qu’elle … から始め、bien arriver を使います。",
      "Je suis rassurée qu’elle *soit bien arrivée*.",
      "到着は安心するよりも先です。arriver は être と組み、elle に合わせて arrivée と書きます。bien は助動詞と過去分詞の間です。"
    ],
    check: [
      "もう彼が出発したのか、疑わしく思っています。",
      "Je doute qu’il ___ parti.",
      "soit",
      "est",
      "douter que で疑いを表します。partir の助動詞 être は、接続法で soit です。est parti は直説法の複合過去です。"
    ]
  },
  {
    id: "grammar-3-future-perfect",
    hint: "未来のある時点で、何がもう済んでいますか。その動作を複合過去にしてから、助動詞だけを単純未来に替えてみましょう。",
    title: "「着いたら連絡する」の「着いた」は未来形？",
    recap: "「読み終えたら」は quand j’aurai fini ce livre。先に終わる動作に前未来を使います。",
    lead: "これから列車に乗る人が「着いたら連絡するね」と約束します。到着も連絡も未来の出来事です。先に到着が済んでいることに焦点を当てると、前未来という形が使えます。",
    examples: [
      ["J’*arriverai* à Lyon à midi.","私は正午にリヨンに着きます。","到着予定をそのまま伝えるので、単純未来です。"],
      ["Quand je *serai arrivée* à Lyon, je t’appellerai.","リヨンに着いたら電話するね。","話し手は女性です。まず到着が完了し、それから電話する順番を前未来と単純未来で示します。"],
      ["À midi, le train *aura déjà quitté* Paris.","正午には、列車はもうパリを出ているでしょう。","正午を基準に、それまでに出発が済んでいると考えています。一文に動詞が一組でも前未来は使えます。"]
    ],
    rule: "avoir または être を単純未来にして、過去分詞を続けます。助動詞の選び方と過去分詞の一致の扱いは複合過去と同じです。quand（〜したら）や dès que（〜したらすぐ）で始まる部分では、その動作が先に完了することを表せます。",
    forms: [
      ["avoir の単純未来","j’aurai, tu auras, il aura, nous aurons, vous aurez, ils auront"],
      ["être の単純未来","je serai, tu seras, elle sera, nous serons, vous serez, elles seront"],
      ["先に終わる動作","dès que nous aurons fini（私たちが終えたらすぐ）"],
      ["未来の時点までの完了","d’ici vendredi, elle sera rentrée（金曜までに彼女は帰宅しているだろう）"]
    ],
    pitfall: "quand の後ろが毎回前未来になるわけではありません。Quand tu seras à Lyon, appelle-moi. は「リヨンにいるときに電話して」。ここでは滞在中の状態を単純未来で表しています。seras と seras arrivé の差を比べてみましょう。",
    task: [
      "「みんなが食べ終わったら、出発しましょう」と言ってください。Quand nous … で始め、finir de manger と partir を使います。",
      "Quand nous *aurons fini* de manger, nous partirons.",
      "先に済むのは食事です。finir の前未来は nous aurons fini、次に起こる出発は nous partirons です。"
    ],
    check: [
      "「彼女が家を出たらすぐ、君に連絡する」と、今後の予定を伝えます。",
      "Dès qu’elle ___ partie, je te préviendrai.",
      "sera",
      "serait",
      "未来の出発が済んだ後に知らせるので、前未来の sera partie を使います。serait partie は条件法過去です。"
    ]
  }
]);
