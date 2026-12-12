/* Each lesson uses a stable StudyGuide ID. Within French sentences *...* marks
   the target form. A check stores context, prompt, right choice, foil and reason. */
(function(root, lessons){
  if(typeof module === 'object' && module.exports) module.exports = lessons;
  else root.GrammarLessons = lessons;
})(typeof globalThis !== 'undefined' ? globalThis : this, [
  {
    id: "grammar-1-etre",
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
    id: "grammar-2-past-avoir",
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
    id: "grammar-3-conditional",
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
  }
]);
