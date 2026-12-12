/* Each line is [French, Japanese]. A branch contains the child's reply, Lumo's
   follow-up, and two [reply, reaction] pairs. The separate ask pair lets the
   child turn the question around without using up either reply. */
(function(root, topics){
  if(typeof module === 'object' && module.exports) module.exports = topics;
  else root.LumoTopics = topics;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  snacks: [
    {
      id: "fruit", title: "りんごとみかん",
      open: ["Tu préfères les pommes ou les mandarines ?","りんごとみかん、どっちが[好|す]き？"],
      ask: [["Lumo, tu préfères les pommes ou les mandarines ?","ルモはりんごとみかん、どっちが[好|す]き？"],["Les mandarines ! J’adore leur parfum sur mes doigts.","みかん！ [指|ゆび]に[残|のこ]るみかんの[香|かお]りが[大好|だいす]き。"]],
      branches: [
        [["Je préfère les mandarines !","みかんのほうが[好|す]き！"],
          ["Moi aussi ! On partage cette mandarine ?","ぼくもだよ！ このみかん、[半分|はんぶん]こする？"], [
            [["Oui, on partage !","うん、わけっこしよう！"],["Le dernier quartier est pour toi. C’est le plus sucré !","さいごのひと[房|ふさ]はきみに。いちばんあまいよ！"]],
            [["Prends-la, j’en ai une autre.","どうぞ、もうひとつあるから。"],["Merci ! Je vais essayer de garder la peau en un seul morceau.","ありがとう！ [皮|かわ]がつながったままむけるか、やってみるね。"]]
          ]],
        [["Les pommes, sans hésiter !","ぜったいりんご！"],
          ["Voilà une pomme ! Tu croques dedans ou tu la coupes ?","はい、りんご！ そのままかじる？ [切|き]る？"], [
            [["Je croque dedans !","かじるよ！"],["Quel bruit ! On t’entend jusqu’au jardin !","いい[音|おと]！ [庭|にわ]まで[聞|き]こえるよ！"]],
            [["Je la coupe en quartiers.","くし[形|がた]に[切|き]るよ。"],["Avec deux petites oreilles, ça fait un lapin !","[小|ちい]さな[耳|みみ]をふたつつけたら、うさぎだ！"]]
          ]]
      ]
    },
    {
      id: "crepe", title: "クレープ[屋|や]さん",
      open: ["Tu veux quoi sur ta crêpe ?","クレープに[何|なに]をのせたい？"],
      ask: [["Tu sais faire sauter les crêpes ?","クレープをポンってひっくり[返|かえ]せる？"],["Oui ! Mais regarde le plafond…","うん！ でも、[天井|てんじょう]を[見|み]てみて……。"]],
      branches: [
        [["Du chocolat, s’il te plaît.","チョコをお[願|ねが]い。"],
          ["Du chocolat fondu ! Je dessine quoi avec ?","とろとろのチョコだね！ [何|なに]を[描|か]こうか？"], [
            [["Un petit chat.","[子|こ]ねこ。"],["Miaou ! Il a une moustache en chocolat.","ニャー！ チョコのひげが[生|は]えたよ。"]],
            [["Ton portrait !","ルモの[顔|かお]！"],["Hé, tu viens de manger mon nez !","あっ、[今|いま]ぼくの[鼻|はな]を[食|た]べたね！"]]
          ]],
        [["Du sucre et du citron.","お[砂糖|さとう]とレモン。"],
          ["J’adore ce mélange ! Je presse tout le citron ?","この[組|く]み[合|あ]わせ、[大好|だいす]き！ レモンは[全部|ぜんぶ]しぼる？"], [
            [["Juste quelques gouttes.","ちょっとだけね。"],["Une goutte, deux, trois… Oups, quatre !","ひとしずく、ふたしずく、みっつ……あっ、よっつ！"]],
            [["Oui, j’aime quand c’est acide !","うん、すっぱいのが[好|す]き！"],["Rien que d’y penser, je fais la grimace !","[想像|そうぞう]しただけで、[顔|かお]がクシャッとなるよ！"]]
          ]]
      ]
    },
    {
      id: "glace", title: "アイスをどうぞ",
      open: ["Quel parfum de glace tu veux goûter ?","どんな[味|あじ]のアイスを[食|た]べてみたい？"],
      ask: [["Tu inventerais quel parfum de glace ?","ルモならどんな[味|あじ]のアイスを[作|つく]る？"],["Nuage au miel ! Tout doux, tout léger.","はちみつ[雲|ぐも]のアイス！ やさしい[甘|あま]さで、ふわふわ。"]],
      branches: [
        [["Fraise !","いちご！"],
          ["Une belle boule rose ! En pot ou en cornet ?","ピンクのまんまるアイス！ カップにする？ コーンにする？"], [
            [["En pot, merci.","カップでお[願|ねが]い。"],["Voilà ! J’ai pris deux cuillères, au cas où…","はい！ いちおうスプーンをふたつもらってきたよ……。"]],
            [["En cornet !","コーンで！"],["Oh ! Une goutte rose sur le bout de ton nez !","あっ！ [鼻|はな]の[先|さき]にピンクのしずくがついてるよ！"]]
          ]],
        [["Pistache, pour changer.","たまにはピスタチオ。"],
          ["Une boule verte ! On ajoute une deuxième boule ?","[緑|みどり]のアイスだ！ もうひとつのせる？"], [
            [["Oui, à la vanille.","うん、バニラを。"],["On dirait une montagne avec de la neige au sommet !","てっぺんに[雪|ゆき]が[積|つ]もった[山|やま]みたい！"]],
            [["Non, une seule, ça suffit.","ううん、ひとつでいいよ。"],["Alors, une petite feuille de menthe pour décorer !","じゃあミントの[葉|は]っぱをちょこんと[飾|かざ]ろう！"]]
          ]]
      ]
    },
    {
      id: "picnic", title: "ピクニックのかご",
      open: ["On met quoi dans notre panier de pique-nique ?","ピクニックのかごに[何|なに]を[入|い]れようか？"],
      ask: [["Tu as pris une nappe pour le pique-nique ?","ピクニックの[敷物|しきもの]は[持|も]った？"],["Oui, la rouge à carreaux. Elle me sert de cape !","うん、[赤|あか]いチェックのだよ。[今|いま]はぼくのマント！"]],
      branches: [
        [["Des sandwichs !","サンドイッチ！"],
          ["Bonne idée ! On les garnit avec quoi ?","いいね！ [何|なに]をはさむ？"], [
            [["Du jambon et du beurre.","ハムとバター。"],["Un jambon-beurre ! Comme à la boulangerie.","ジャンボンブールだ！ パン[屋|や]さんみたい。"]],
            [["Du fromage et des tomates.","チーズとトマト。"],["Je coupe les tomates. Toi, tu goûtes le fromage !","ぼくがトマトを[切|き]るね。きみはチーズの[味見|あじみ]をお[願|ねが]い！"]]
          ]],
        [["Des tomates cerises.","ミニトマト。"],
          ["Elles roulent partout ! Où est la dernière ?","コロコロ[転|ころ]がっちゃう！ [最後|さいご]のひとつはどこ？"], [
            [["Sous la serviette !","ナプキンの[下|した]！"],["Trouvée ! Elle jouait à cache-cache.","[見|み]つけた！ かくれんぼしてたんだね。"]],
            [["Dans ta poche !","ルモのポケット！"],["Ah, voilà pourquoi ma poche est toute ronde !","あっ、だからぼくのポケットがまんまるだったんだ！"]]
          ]]
      ]
    },
    {
      id: "soupe", title: "ふしぎなスープ",
      open: ["Tu devines ce qu’il y a dans ma soupe orange ?","ぼくのオレンジ[色|いろ]のスープ、[何|なに]が[入|はい]ってると[思|おも]う？"],
      ask: [["Tu as appris à cuisiner comment ?","ルモ、どうやって[料理|りょうり]を[覚|おぼ]えたの？"],["En goûtant tout ! Même mes soupes ratées.","なんでも[味見|あじみ]したんだ！ [失敗|しっぱい]したスープもね。"]],
      branches: [
        [["Des carottes ?","にんじんかな？"],
          ["Oui, trois carottes ! Tu veux des croûtons ?","うん、にんじんが３[本|ぼん]！ クルトンものせる？"], [
            [["Oui, beaucoup !","うん、たっぷり！"],["On ne voit même plus la soupe !","スープが[見|み]えなくなっちゃった！"]],
            [["Non, merci.","ううん、ありがとう。"],["Ça tombe bien, je les ai tous mangés…","よかった。[実|じつ]はぼくが[全部|ぜんぶ][食|た]べちゃったんだ……。"]]
          ]],
        [["Du potiron ?","かぼちゃかな？"],
          ["Oui, du potiron aussi ! Tu veux la goûter ?","うん、かぼちゃも[入|はい]ってる！ [味見|あじみ]してみる？"], [
            [["Oui, juste une cuillerée.","うん、ひとさじだけ。"],["Regarde, tu as une moustache orange !","ほら、オレンジ[色|いろ]のひげができたよ！"]],
            [["J’attends un peu.","ちょっと[待|ま]つよ。"],["Tu as raison, elle fume encore. Je souffle !","そうだね、まだ[湯気|ゆげ]が[出|で]てる。ふうふうするね！"]]
          ]]
      ]
    },
    {
      id: "chocolat", title: "ホットチョコレート",
      open: ["Tu veux un chocolat chaud dans quelle tasse ?","どのカップでホットチョコレートを[飲|の]みたい？"],
      ask: [["Tu bois quoi quand il fait froid ?","ルモは[寒|さむ]いとき、[何|なに]を[飲|の]むの？"],["Du chocolat chaud ! Je me chauffe les pattes avec la tasse.","ホットチョコレート！ カップで[前足|まえあし]を[温|あたた]めるんだ。"]],
      branches: [
        [["La grande tasse bleue !","[大|おお]きな[青|あお]いカップ！"],
          ["On dirait une petite mer ! Qu’est-ce qui flotte dessus ?","[小|ちい]さな[海|うみ]みたい！ [何|なに]が[浮|う]かんでるのかな？"], [
            [["Une guimauve !","マシュマロ！"],["C’est notre bateau. Il fond tout doucement !","ぼくたちの[船|ふね]だね。ゆっくりとけていくよ！"]],
            [["Une île de crème !","クリームの[島|しま]！"],["Cap sur l’île ! Ma cuillère sert de rame.","[島|しま]に[向|む]けて[出発|しゅっぱつ]！ スプーンがオールだよ。"]]
          ]],
        [["Celle avec les étoiles.","[星|ほし]のついたカップ。"],
          ["Oh, ma préférée ! Tu veux quoi avec ton chocolat ?","あっ、ぼくのお[気|き]に[入|い]り！ チョコと[一緒|いっしょ]に[何|なに]がほしい？"], [
            [["Un petit biscuit.","ビスケットをひとつ。"],["Trempe-le un peu… Plouf ! Il est au fond !","ちょっとひたして……ポチャン！ [底|そこ]に[沈|しず]んだ！"]],
            [["Un bon livre.","おもしろい[本|ほん]。"],["Viens sous la couverture, on lit ensemble !","[毛布|もうふ]においで。[一緒|いっしょ]に[読|よ]もう！"]]
          ]]
      ]
    },
    {
      id: "boulangerie", title: "パン[屋|や]さんの[朝|あさ]",
      open: ["Ça sent bon ici ! On achète quoi à la boulangerie ?","いいにおい！ パン[屋|や]さんで[何|なに]を[買|か]う？"],
      ask: [["Tu aimes quel morceau de la baguette ?","ルモはバゲットのどの[部分|ぶぶん]が[好|す]き？"],["Le bout bien croustillant ! Et il y en a deux !","カリカリの[端|はし]っこ！ しかもふたつあるよ！"]],
      branches: [
        [["Une baguette bien cuite.","こんがり[焼|や]いたバゲット。"],
          ["Quelle longue baguette ! Comment on la transporte ?","[長|なが]いバゲットだね！ どうやって[運|はこ]ぶ？"], [
            [["Dans mon sac à dos.","リュックに[入|い]れるよ。"],["Elle dépasse ! On dirait une antenne.","はみ[出|で]てるよ！ アンテナみたい。"]],
            [["On la coupe en deux.","ふたつに[切|き]ろう。"],["Un bout chacun ! Je grignote le mien en route.","ひとつずつだね！ ぼくは[歩|ある]きながらかじっちゃおう。"]]
          ]],
        [["Deux croissants, s’il vous plaît !","クロワッサンをふたつください！"],
          ["Un pour toi, un pour moi ! On les mange où ?","きみとぼくにひとつずつ！ どこで[食|た]べる？"], [
            [["Sur ce banc, au soleil.","[日|ひ]なたのこのベンチで。"],["Un moineau nous regarde. Il attend les miettes !","すずめがこっちを[見|み]てる。パンくずを[待|ま]ってるよ！"]],
            [["À la maison, au chaud.","あったかいおうちで。"],["J’apporte les assiettes. Gare aux miettes sur le canapé !","お[皿|さら]を[持|も]ってくるね。ソファにこぼさないようにね！"]]
          ]]
      ]
    },
    {
      id: "gateau", title: "お[祝|いわ]いのケーキ",
      open: ["On fait un gâteau pour fêter quoi ?","[何|なん]のお[祝|いわ]いにケーキを[作|つく]ろうか？"],
      ask: [["C’est quand, ton anniversaire ?","ルモの[誕生日|たんじょうび]はいつ？"],["C’est un secret. Un indice ? Il y a des fleurs partout !","ひみつだよ。ヒント？ あちこちにお[花|はな]が[咲|さ]いてるよ！"]],
      branches: [
        [["Notre amitié !","ふたりの[友情|ゆうじょう]！"],
          ["Un gâteau pour nous deux ! Quelle forme on lui donne ?","ふたりのためのケーキだ！ どんな[形|かたち]にする？"], [
            [["Un grand cœur.","[大|おお]きなハート。"],["J’écris nos deux prénoms dessus avec du sucre !","お[砂糖|さとう]でふたりの[名前|なまえ]を[書|か]くね！"]],
            [["Deux étoiles collées.","くっついたふたつの[星|ほし]。"],["Comme nous ! Chacun son étoile, et toujours ensemble.","ぼくたちみたい！ ひとりにひとつずつ、いつも[一緒|いっしょ]。"]]
          ]],
        [["Le début des vacances !","お[休|やす]みの[始|はじ]まり！"],
          ["Vive les vacances ! On décore le gâteau comment ?","お[休|やす]みばんざい！ ケーキの[飾|かざ]りはどうする？"], [
            [["Une plage en sucre !","お[砂糖|さとう]の[砂浜|すなはま]！"],["Je plante un petit parasol dans le sable !","[砂|すな]に[小|ちい]さなパラソルを[立|た]てるね！"]],
            [["Des montagnes de crème !","クリームの[山|やま]！"],["Je fais une piste de ski avec ma fourchette !","フォークでスキーのコースを[作|つく]るよ！"]]
          ]]
      ]
    },
    {
      id: "marche", title: "マルシェの[朝|あさ]",
      open: ["Sur le marché, tu préfères les fruits ou les fromages ?","マルシェでは、くだものとチーズのどっちが[好|す]き？"],
      ask: [["Au marché, tu dis quoi au marchand ?","マルシェでお[店|みせ]の[人|ひと]になんて[言|い]うの？"],["Je dis bonjour, puis je demande si je peux goûter !","こんにちはって[言|い]ってから、[味見|あじみ]してもいいか[聞|き]くよ！"]],
      branches: [
        [["Les fruits, surtout les cerises !","くだもの、[特|とく]にさくらんぼ！"],
          ["Regarde ces cerises ! Tu en veux combien ?","あのさくらんぼを[見|み]て！ どのくらいほしい？"], [
            [["Une petite poignée.","ひとつかみ。"],["Tiens, ces deux-là sont attachées. Des boucles d’oreilles !","ほら、ふたつくっついてる。イヤリングだ！"]],
            [["Un kilo pour tout le monde !","みんなの[分|ぶん]も[入|い]れて１キロ！"],["Je porte le sac, mais on partage les cerises !","ふくろはぼくが[持|も]つよ。でもさくらんぼは[分|わ]けっこね！"]]
          ]],
        [["Les fromages !","チーズ！"],
          ["Il y en a tellement ! Lequel on goûte ?","いっぱいあるね！ どれを[味見|あじみ]しよう？"], [
            [["Le petit fromage rond.","まんまるの[小|ちい]さなチーズ。"],["Du camembert ! Il est tout crémeux au milieu.","カマンベールだ！ [中|なか]はとろとろだよ。"]],
            [["Celui qui sent fort !","においが[強|つよ]いやつ！"],["Mon nez dit non, mais ma bouche dit oui !","ぼくの[鼻|はな]はイヤって[言|い]うけど、[口|くち]はいいよって！"]]
          ]]
      ]
    },
    {
      id: "pizza", title: "ピザ[屋|や]さんごっこ",
      open: ["Bienvenue dans ma pizzeria ! Quelle pizza tu veux ?","ぼくのピザ[屋|や]さんにようこそ！ どんなピザがいい？"],
      ask: [["Comment s’appelle ta pizzeria ?","ルモのピザ[屋|や]さん、なんていう[名前|なまえ]？"],["« Chez Lumo » ! La maison des pizzas pas très rondes.","「ルモのお[店|みせ]」！ あまり[丸|まる]くないピザの[店|みせ]だよ。"]],
      branches: [
        [["Une pizza aux champignons.","きのこのピザ。"],
          ["Je fais une forêt de champignons ! Qui habite là ?","きのこの[森|もり]を[作|つく]るよ！ だれが[住|す]んでるかな？"], [
            [["Une souris.","ねずみ。"],["Ah, c’est elle qui a mangé tout le fromage !","あっ、チーズを[全部|ぜんぶ][食|た]べたのはあのこか！"]],
            [["Un escargot.","かたつむり。"],["Je lui fais une coquille avec une olive !","オリーブで[殻|から]を[作|つく]ってあげよう！"]]
          ]],
        [["Une pizza aux quatre fromages !","４[種類|しゅるい]のチーズのピザ！"],
          ["Ça fait des fils ! Comment tu manges ta pizza ?","チーズがのびるよ！ ピザはどうやって[食|た]べる？"], [
            [["Avec les mains.","[手|て]で[食|た]べるよ。"],["Ta part est encore reliée à la mienne !","きみのピザ、まだぼくのとつながってるよ！"]],
            [["Avec une fourchette.","フォークで。"],["Tu peux enrouler le fromage comme des spaghettis !","スパゲッティみたいにチーズをくるくる[巻|ま]けるね！"]]
          ]]
      ]
    },
    {
      id: "matin", title: "まだ[眠|ねむ]い[朝|あさ]",
      open: ["Au petit déjeuner, tu préfères le sucré ou le salé ?","[朝|あさ]ごはんは[甘|あま]いものと、しょっぱいもの、どっちが[好|す]き？"],
      ask: [["Tu te lèves tôt pour le petit déjeuner ?","ルモは[朝|あさ]ごはんのために[早起|はやお]きする？"],["Seulement quand je sens le pain grillé !","トーストのにおいがするときだけね！"]],
      branches: [
        [["Le sucré !","[甘|あま]いもの！"],
          ["Alors, sur ta tartine, du miel ou de la confiture ?","じゃあパンには、はちみつ？ それともジャム？"], [
            [["De la confiture d’abricots.","あんずジャム。"],["Un petit soleil orange sur ton pain !","パンの[上|うえ]にオレンジ[色|いろ]の[小|ちい]さな[太陽|たいよう]だ！"]],
            [["Du miel, s’il te plaît.","はちみつをお[願|ねが]い。"],["Oh, ça colle ! Ma cuillère ne veut plus me lâcher !","あっ、べたべた！ スプーンがぼくから[離|はな]れたがらないよ！"]]
          ]],
        [["Le salé, surtout les œufs.","しょっぱいもの。[特|とく]にたまご。"],
          ["Tu les aimes comment, tes œufs ?","たまごはどんなふうに[食|た]べるのが[好|す]き？"], [
            [["À la coque.","[半熟|はんじゅく]のゆでたまご。"],["Je prépare des mouillettes pour tremper dans le jaune !","[黄身|きみ]につける[細長|ほそなが]いパンを[用意|ようい]するね！"]],
            [["Au plat !","[目玉焼|めだまや]き！"],["Avec deux œufs et un sourire en ketchup, ça fait un visage !","たまごふたつとケチャップのにっこりお[口|くち]で、[顔|かお]になるよ！"]]
          ]]
      ]
    },
    {
      id: "biscuits", title: "クッキーの[缶|かん]",
      open: ["J’ai une boîte de biscuits. Tu en veux un ?","クッキーの[缶|かん]があるよ。ひとついる？"],
      ask: [["Tu caches où tes biscuits ?","ルモはクッキーをどこに[隠|かく]すの？"],["Derrière les livres… Mais les miettes me trahissent !","[本|ほん]の[後|うし]ろ……でも、[食|た]べくずでばれちゃう！"]],
      branches: [
        [["Oui, merci !","うん、ありがとう！"],
          ["Il reste une lune et un poisson. Tu choisis lequel ?","[月|つき]と[魚|さかな]が[残|のこ]ってるよ。どっちにする？"], [
            [["La lune.","お[月|つき]さま。"],["Une petite bouchée… et voilà un croissant de lune !","ひとくちかじって……ほら、[三日月|みかづき]だ！"]],
            [["Le poisson.","お[魚|さかな]。"],["Vite, il va plonger dans ton verre de lait !","あっ、ミルクのコップに[飛|と]び[込|こ]みそう！"]]
          ]],
        [["Pas maintenant, merci.","[今|いま]はいいよ、ありがとう。"],
          ["Je ferme la boîte. Tu sais ce qu’elle fait quand on la secoue ?","[缶|かん]を[閉|し]めるね。[振|ふ]るとどうなるか[知|し]ってる？"], [
            [["De la musique ?","[音楽|おんがく]が[鳴|な]るの？"],["Tac, tac, tac ! Je joue de la boîte à biscuits !","カタカタカタ！ ぼくの[楽器|がっき]はビスケットの[缶|かん]だよ！"]],
            [["Des miettes ?","クッキーがくだけるの？"],["Bien vu ! On va éviter de la secouer, alors.","するどいね！ じゃあ[振|ふ]らないでおこう。"]]
          ]]
      ]
    }
  ],
  voyages: [
    {
      id: "france", title: "フランスのどこが[好|す]き？",
      open: ["En France, tu préfères Paris ou le bord de mer ?","フランスなら、パリと[海辺|うみべ]、どっちが[好|す]き？"],
      ask: [["Quel est ton endroit préféré en France, Lumo ?","ルモはフランスのどこがいちばん[好|す]き？"],["Le Vieux-Port de Marseille ! Les bateaux dansent sur l’eau.","マルセイユの[旧港|きゅうこう]！ [船|ふね]が[水|みず]の[上|うえ]でおどってるんだ。"]],
      branches: [
        [["J’adore Paris !","パリが[大好|だいす]き！"],
          ["Paris, alors ! Tu me montres quoi en premier ?","じゃあパリだね！ [最初|さいしょ]に[何|なに]を[見|み]せてくれる？"], [
            [["La tour Eiffel !","エッフェル[塔|とう]！"],["Je lève la tête et… hop ! Mon béret tombe.","[上|うえ]を[向|む]いたら……ぽとっ！ ベレー[帽|ぼう]が[落|お]ちちゃった。"]],
            [["Ma rue préférée.","お[気|き]に[入|い]りの[通|とお]り。"],["Chut ! On garde cette rue pour nous deux.","しーっ！ ふたりだけの[秘密|ひみつ]の[通|とお]りにしよう。"]]
          ]],
        [["Je préfère la mer.","[海|うみ]のほうが[好|す]き。"],
          ["Moi aussi ! On fait quoi sur la plage ?","ぼくも！ [浜辺|はまべ]で[何|なに]をしようか？"], [
            [["Un château de sable !","[砂|すな]のお[城|しろ]！"],["Je creuse un canal pour les petits crabes.","[小|ちい]さなカニのために[水路|すいろ]を[掘|ほ]るよ。"]],
            [["On écoute les vagues.","[波|なみ]の[音|おと]を[聞|き]こう。"],["Chhh… On dirait que la mer nous dit un secret.","ざざーっ……[海|うみ]が[秘密|ひみつ]を[教|おし]えてくれるみたい。"]]
          ]]
      ]
    },
    {
      id: "eiffel", title: "エッフェル[塔|とう]と[記念写真|きねんしゃしん]",
      open: ["Comment on prend la tour Eiffel en photo ?","エッフェル[塔|とう]、どんな[写真|しゃしん]にしようか？"],
      ask: [["Tu sais prendre des photos ?","ルモは[写真|しゃしん]を[撮|と]れる？"],["Oui ! Mais parfois, je prends mon nez en photo.","うん！ でもたまに、[自分|じぶん]の[鼻|はな]を[撮|と]っちゃうんだ。"]],
      branches: [
        [["Avec toi devant !","ルモが[前|まえ]に[立|た]って！"],
          ["Je prends la pose ! Je fais quoi ?","ポーズをとるね！ どうしたらいい？"], [
            [["Saute !","ジャンプして！"],["Hop ! Sur la photo, je vole au-dessus de Paris !","ぴょん！ [写真|しゃしん]のぼく、パリの[上|うえ]を[飛|と]んでる！"]],
            [["Fais un grand sourire !","にっこり[笑|わら]って！"],["Comme ça ? Aïe, mes joues !","こう？ いてて、ほっぺが！"]]
          ]],
        [["De très loin !","うんと[遠|とお]くから！"],
          ["Oh, elle est toute petite ! On la pose où ?","わあ、ちっちゃくなった！ どこにのせよう？"], [
            [["Sur ta main.","ルモの[手|て]の[上|うえ]。"],["Regarde, la tour tient dans ma main !","[見|み]て、[塔|とう]がぼくの[手|て]にのった！"]],
            [["Sur ton chapeau.","[帽子|ぼうし]の[上|うえ]。"],["C’est le chapeau le plus haut de Paris !","パリでいちばん[背|せ]の[高|たか]い[帽子|ぼうし]だよ！"]]
          ]]
      ]
    },
    {
      id: "seine", title: "セーヌ[川|がわ]で[手|て]をふろう",
      open: ["Un bateau passe sur la Seine ! Tu vois qui à bord ?","セーヌ[川|がわ]を[船|ふね]が[通|とお]るよ！ だれが[乗|の]ってる？"],
      ask: [["Tu as déjà pris le bateau ?","ルモは[船|ふね]に[乗|の]ったことある？"],["Oui. Sous le premier pont, j’ai baissé la tête !","うん。[最初|さいしょ]の[橋|はし]の[下|した]で、つい[頭|あたま]を[下|さ]げちゃった！"]],
      branches: [
        [["Des enfants !","[子|こ]どもたち！"],
          ["Ils nous font signe ! On répond comment ?","こっちに[手|て]をふってる！ どうやって[返|かえ]す？"], [
            [["On fait coucou !","こっちも[手|て]をふろう！"],["Coucou ! Oh, même le capitaine nous fait signe !","やっほー！ あっ、[船長|せんちょう]さんまで[手|て]をふってる！"]],
            [["On fait un cœur !","ハートを[作|つく]ろう！"],["Ta main et la mienne… voilà un grand cœur !","きみの[手|て]とぼくの[手|て]で……[大|おお]きなハートのできあがり！"]]
          ]],
        [["Un chien !","[犬|いぬ]だよ！"],
          ["Il regarde le pont. Qu’est-ce qu’il cherche ?","[橋|はし]を[見|み]てるね。[何|なに]を[探|さが]してるのかな？"], [
            [["Son copain.","[友|とも]だち。"],["Un autre chien l’attend sur le pont !","[橋|はし]の[上|うえ]でもう[一匹|いっぴき]の[犬|いぬ]が[待|ま]ってるよ！"]],
            [["Le pain de la boulangerie.","パン[屋|や]さんのパン。"],["Ah, oui ! Je sens le pain chaud, moi aussi !","ほんとだ！ ぼくにも[焼|や]きたてパンのにおいがする！"]]
          ]]
      ]
    },
    {
      id: "louvre", title: "ルーヴルの[絵|え]の[中|なか]へ",
      open: ["Au Louvre, dans quel tableau aimerais-tu entrer ?","ルーヴルで[絵|え]の[中|なか]に[入|はい]れるなら、どの[絵|え]がいい？"],
      ask: [["Tu aimes peindre, Lumo ?","ルモは[絵|え]をかくのが[好|す]き？"],["Oui ! Pour les étoiles, j’utilise le bout de mon doigt.","うん！ [星|ほし]は[指先|ゆびさき]でかくよ。"]],
      branches: [
        [["La forêt.","[森|もり]の[絵|え]。"],
          ["Ça sent la mousse ! Tu entends quoi ?","コケのにおいがする！ [何|なに]が[聞|き]こえる？"], [
            [["Un oiseau qui chante.","[鳥|とり]の[歌声|うたごえ]。"],["Il chante chaque fois que tu regardes le tableau !","きみが[絵|え]を[見|み]るたびに[歌|うた]うんだね！"]],
            [["Des pas derrière nous.","うしろから[足音|あしおと]がする。"],["Oh ! Notre ombre nous suit sur la pointe des pieds.","あっ！ ぼくらの[影|かげ]がつま[先立|さきだ]ちでついてくる。"]]
          ]],
        [["Le grand dîner.","ごちそうの[絵|え]。"],
          ["Il reste une place à table ! On la propose à qui ?","[席|せき]がひとつ[空|あ]いてるよ！ だれを[誘|さそ]う？"], [
            [["Au peintre.","この[絵|え]をかいた[人|ひと]。"],["Il arrive avec un pinceau pour dessiner le dessert !","デザートをかくために、[筆|ふで]を[持|も]ってきたよ！"]],
            [["Au chat du tableau.","[絵|え]の[中|なか]のネコ。"],["Trop tard ! Il dort déjà sur la chaise.","おそかった！ もういすの[上|うえ]で[寝|ね]てるよ。"]]
          ]]
      ]
    },
    {
      id: "caen", title: "カーンの[町|まち]で[見|み]つけた！",
      open: ["À Caen, qu’est-ce que tu vois au loin ?","カーンの[町|まち]だよ。[遠|とお]くに[何|なに]が[見|み]える？"],
      ask: [["Comment tu te repères à Caen ?","ルモはカーンで[何|なに]を[目印|めじるし]にしてる？"],["Je cherche la tour blanche du CHU. Ah, la voilà !","[大学病院|だいがくびょういん]の[白|しろ]い[高層棟|こうそうとう]を[探|さが]すんだ。あっ、あった！"]],
      branches: [
        [["Le château !","お[城|しろ]！"],
          ["Il a de gros murs ! On invente un mot de passe ?","[立派|りっぱ]な[城壁|じょうへき]だね！ [合言葉|あいことば]を[考|かんが]えようか？"], [
            [["« Pomme de Normandie » !","「ノルマンディーのりんご」！"],["La porte s’ouvre… et une pomme roule à nos pieds !","[門|もん]が[開|ひら]いて……りんごが[足元|あしもと]にころん！"]],
            [["« Bonjour, château ! »","「こんにちは、お[城|しろ]！」"],["Le château répond « Bonjour ! » avec une grosse voix.","お[城|しろ]が[太|ふと]い[声|こえ]で「こんにちは！」だって。"]]
          ]],
        [["La tour blanche de l’hôpital !","[病院|びょういん]の[白|しろ]い[高層棟|こうそうとう]！"],
          ["Oui ! Tu dessines quoi au-dessus de la tour ?","そう！ [絵|え]にかくなら、[建物|たてもの]の[上|うえ]に[何|なに]をかく？"], [
            [["Un arc-en-ciel.","[虹|にじ]。"],["Je te passe mes crayons. Voilà les sept couleurs !","ぼくの[色鉛筆|いろえんぴつ]をどうぞ。７[色|しょく]あるよ！"]],
            [["Un petit nuage.","[小|ちい]さな[雲|くも]。"],["On dirait un chapeau blanc sur la tour !","[建物|たてもの]が[白|しろ]い[帽子|ぼうし]をかぶってるみたい！"]]
          ]]
      ]
    },
    {
      id: "strasbourg", title: "ストラスブールのさかさまの[町|まち]",
      open: ["À Strasbourg, tu regardes les maisons ou leur reflet dans l’eau ?","ストラスブールで[家|いえ]を[見|み]る？ それとも[水|みず]に[映|うつ]った[家|いえ]？"],
      ask: [["Où veux-tu te promener à Strasbourg ?","ルモはストラスブールのどこを[散歩|さんぽ]したい？"],["À la Petite France. Je veux dessiner au bord de l’eau.","プティット・フランスだよ。[水辺|みずべ]で[絵|え]をかきたいんだ。"]],
      branches: [
        [["Les maisons colorées !","カラフルな[家|いえ]！"],
          ["Et toi, tu voudrais une porte de quelle couleur ?","きみなら、どんな[色|いろ]のドアがいい？"], [
            [["Jaune comme le soleil.","おひさまみたいな[黄色|きいろ]。"],["Même sous la pluie, il fera beau chez toi !","[雨|あめ]の[日|ひ]でも、きみの[家|いえ]は[晴|は]れだね！"]],
            [["Bleue comme le ciel.","[空|そら]みたいな[青|あお]。"],["Je peins deux petits nuages à côté de la poignée.","ドアの[取|と]っ[手|て]の[横|よこ]に、[小|ちい]さな[雲|くも]をふたつかくね。"]]
          ]],
        [["Leur reflet dans l’eau.","[水|みず]に[映|うつ]った[家|いえ]。"],
          ["Oh, les maisons bougent ! Qui fait des vagues ?","あっ、[家|いえ]がゆれてる！ だれが[波|なみ]を[立|た]てたの？"], [
            [["Un canard !","カモだよ！"],["À chaque coup de patte, les toits dansent !","カモが[足|あし]を[動|うご]かすたびに、[屋根|やね]がおどるよ！"]],
            [["Un bateau qui passe.","[通|とお]りかかった[船|ふね]。"],["Les fenêtres sont toutes rondes… et hop, de nouveau carrées !","[窓|まど]がぜんぶまんまる……あっ、また[四角|しかく]になった！"]]
          ]]
      ]
    },
    {
      id: "mont-saint-michel", title: "モン・サン・ミシェルの[秘密|ひみつ]",
      open: ["De loin, le Mont-Saint-Michel ressemble à quoi ?","[遠|とお]くから[見|み]ると、モン・サン・ミシェルは[何|なに]に[見|み]える？"],
      ask: [["Tu préfères le Mont-Saint-Michel le matin ou le soir ?","ルモは[朝|あさ]と[夕方|ゆうがた]、どっちのモン・サン・ミシェルが[好|す]き？"],["Le soir, quand la première lumière s’allume tout en haut.","[夕方|ゆうがた]かな。てっぺんに[最初|さいしょ]の[明|あ]かりがつくころ。"]],
      branches: [
        [["À un château de sable.","[砂|すな]のお[城|しろ]みたい。"],
          ["Un château géant ! Qui a pu le construire ?","すごく[大|おお]きなお[城|しろ]だね！ だれが[作|つく]ったのかな？"], [
            [["Mille petits crabes.","[小|ちい]さなカニが1000[匹|びき]。"],["Avec deux pinces chacun, ça fait deux mille outils !","はさみが２[本|ほん]ずつだから、[道具|どうぐ]が2000[個|こ]もあるね！"]],
            [["Un géant avec un seau.","バケツを[持|も]った[巨人|きょじん]。"],["Son seau doit être grand comme une maison !","そのバケツ、[家|いえ]くらい[大|おお]きそう！"]]
          ]],
        [["À un bateau sur la mer.","[海|うみ]に[浮|う]かぶ[船|ふね]みたい。"],
          ["Et si cette île partait en voyage ? On va où ?","この[島|しま]が[旅|たび]に[出|で]たら？ どこへ[行|い]こうか？"], [
            [["Au pays des baleines !","クジラの[国|くに]へ！"],["J’apprends déjà leur chanson. Ouuuu !","もうクジラの[歌|うた]を[練習中|れんしゅうちゅう]だよ。うお〜ん！"]],
            [["On reste dans la baie.","この[湾|わん]にいようよ。"],["D’accord. On fait juste un petit tour au soleil couchant.","うん。[夕日|ゆうひ]を[浴|あ]びながら、ちょっとひと[回|まわ]りしよう。"]]
          ]]
      ]
    },
    {
      id: "chambord", title: "シャンボール[城|じょう]のかくれんぼ",
      open: ["On joue à cache-cache au château de Chambord ?","シャンボール[城|じょう]でかくれんぼしない？"],
      ask: [["Tu es fort à cache-cache ?","ルモはかくれんぼが[得意|とくい]？"],["Pas vraiment… Je ris dès que quelqu’un approche !","あんまり……だれかが[近|ちか]づくと、すぐ[笑|わら]っちゃうんだ！"]],
      branches: [
        [["Je compte, tu te caches !","こっちが[数|かぞ]えるから、ルモはかくれて！"],
          ["D’accord ! Tu comptes jusqu’à combien ?","わかった！ いくつまで[数|かぞ]える？"], [
            [["Jusqu’à trois !","３まで！"],["Un, deux… Attends, je cherche encore une cachette !","１、２……[待|ま]って、まだかくれる[場所|ばしょ]を[探|さが]してるよ！"]],
            [["Jusqu’à cent.","100まで。"],["Super ! J’ai même le temps de finir mon goûter.","やった！ おやつを[食|た]べ[終|お]わる[時間|じかん]まであるね。"]]
          ]],
        [["Je me cache, tu me cherches !","かくれるから、ルモが[探|さが]して！"],
          ["Dix ! J’arrive ! Tu me donnes un indice ?","10！ もういいかい！ ヒントをくれる？"], [
            [["Je vois le jardin.","[庭|にわ]が[見|み]えるよ。"],["Une fenêtre ! Mais il y en a tellement…","[窓|まど]のそばだ！ でも[窓|まど]がこんなにたくさん……。"]],
            [["Tu entends mes pas ?","[足音|あしおと]が[聞|き]こえる？"],["Toc, toc ! Ah, c’est moi qui marche !","コツ、コツ！ あれ、ぼくの[足音|あしおと]だ！"]]
          ]]
      ]
    },
    {
      id: "marseille", title: "マルセイユの[船長|せんちょう]さん",
      open: ["Au Vieux-Port de Marseille, tu choisis quel bateau ?","マルセイユの[旧港|きゅうこう]だよ。どの[船|ふね]を[選|えら]ぶ？"],
      ask: [["Qu’est-ce que tu emportes en mer ?","ルモは[海|うみ]に[何|なに]を[持|も]っていくの？"],["Mes jumelles ! Pour voir les dauphins avant tout le monde.","[双眼鏡|そうがんきょう]！ だれよりも[早|はや]くイルカを[見|み]つけるんだ。"]],
      branches: [
        [["Le petit bateau rouge.","[小|ちい]さな[赤|あか]い[船|ふね]。"],
          ["Il lui faut un nom ! Tu l’appelles comment ?","[名前|なまえ]がいるね！ なんて[呼|よ]ぶ？"], [
            [["La Fraise !","いちご[号|ごう]！"],["Tout le port va avoir envie de dessert !","[港|みなと]のみんながデザートを[食|た]べたくなるよ！"]],
            [["Le Petit Éclair !","ちびっこいなずま[号|ごう]！"],["Zou ! Il file plus vite que le vent !","びゅん！ [風|かぜ]よりも[速|はや]いぞ！"]]
          ]],
        [["Le grand voilier blanc.","[大|おお]きな[白|しろ]いヨット。"],
          ["On hisse la voile ! Qui tient la barre ?","[帆|ほ]をあげよう！ だれがかじを[取|と]る？"], [
            [["C’est moi qui tiens la barre !","かじはまかせて！"],["Très bien ! Cap sur la grande île !","よし！ [大|おお]きな[島|しま]に[向|む]けて[出発|しゅっぱつ]！"]],
            [["À toi, Lumo !","ルモ、お[願|ねが]い！"],["D’accord ! À gauche… euh, l’autre gauche !","まかせて！ [左|ひだり]……ええと、[反対側|はんたいがわ]の[左|ひだり]！"]]
          ]]
      ]
    },
    {
      id: "versailles", title: "ヴェルサイユの[舞踏会|ぶとうかい]",
      open: ["Ce soir, il y a un bal à Versailles. Tu fais quoi ?","[今夜|こんや]はヴェルサイユで[舞踏会|ぶとうかい]だよ。きみは[何|なに]をする？"],
      ask: [["Tu mettrais quoi pour un bal à Versailles ?","ヴェルサイユの[舞踏会|ぶとうかい]なら、[何|なに]を[着|き]ていく？"],["Un nœud papillon. Le mien est presque aussi grand que moi !","ちょうネクタイだよ。ぼくと[同|おな]じくらい[大|おお]きいんだ！"]],
      branches: [
        [["Je danse avec toi !","ルモとおどる！"],
          ["Tu m’apprends un pas de danse ?","ダンスのステップを[教|おし]えてくれる？"], [
            [["Un pas à droite !","[右|みぎ]に[一歩|いっぽ]！"],["Oups ! Pardon pour ton pied !","おっと！ [足|あし]をふんじゃってごめんね！"]],
            [["Tourne sur toi-même !","くるっと[回|まわ]って！"],["Oh ! Maintenant, tout le palais tourne !","わあ！ [今度|こんど]は[宮殿|きゅうでん]がぐるぐる[回|まわ]ってる！"]]
          ]],
        [["Je joue de la musique.","[音楽|おんがく]を[演奏|えんそう]するよ。"],
          ["J’ouvre grand les oreilles ! Tu joues de quel instrument ?","[耳|みみ]をすませるよ！ [何|なん]の[楽器|がっき]を[演奏|えんそう]するの？"], [
            [["Du piano.","ピアノだよ。"],["Dès la première note, mes pieds se mettent à danser !","[最初|さいしょ]の[音|おと]で、ぼくの[足|あし]がおどりだすよ！"]],
            [["Du tambour !","たいこ！"],["Boum, boum ! Même mon cœur suit le rythme !","ドン、ドン！ [心臓|しんぞう]までリズムにのってる！"]]
          ]]
      ]
    },
    {
      id: "notre-dame", title: "ノートルダムの[鐘|かね]",
      open: ["Les cloches de Notre-Dame sonnent ! Tu les entends ?","ノートルダムの[鐘|かね]が[鳴|な]ってるよ！ [聞|き]こえる？"],
      ask: [["Quelle heure est-il, Lumo ?","ルモ、[今|いま]は[何時|なんじ]？"],["Midi pile ! Mon ventre sonne aussi.","ちょうど12[時|じ]！ ぼくのおなかも[鳴|な]ってるよ。"]],
      branches: [
        [["Oui, ding dong !","うん、カランコロン！"],
          ["On imite les cloches à deux ? Tu fais quel son ?","ふたりで[鐘|かね]のまねをしようか？ きみはどんな[音|おと]を[出|だ]す？"], [
            [["Un petit « ding » !","[小|ちい]さく「カラン」！"],["Et moi, un gros « DOOONG » !","じゃあ、ぼくは[大|おお]きく「ゴーーン」！"]],
            [["Un long « dong » !","[長|なが]く「ゴーン」！"],["Ding, ding, ding ! Trois petits sons dans un seul grand !","リン、リン、リン！ [長|なが]い[音|おと]ひとつの[間|あいだ]に、[小|ちい]さな[音|おと]がみっつ！"]]
          ]],
        [["Pas très bien.","あんまり[聞|き]こえない。"],
          ["Qu’est-ce qui fait tout ce bruit ?","こんなににぎやかなのは[何|なん]の[音|おと]だろう？"], [
            [["Les pigeons !","ハトだよ！"],["Roucou, roucou… Ils chantent avec les cloches !","クルックー、クルックー……[鐘|かね]といっしょに[歌|うた]ってるんだ！"]],
            [["Le vent dans les arbres.","[木々|きぎ]をゆらす[風|かぜ]だよ。"],["Écoute, le vent se calme… Ding !","[聞|き]いて、[風|かぜ]が[静|しず]かになってきたよ……カラン！"]]
          ]]
      ]
    },
    {
      id: "arc-de-triomphe", title: "[凱旋門|がいせんもん]の[絵|え]はがき",
      open: ["On envoie une carte de l’Arc de triomphe à qui ?","[凱旋門|がいせんもん]の[絵|え]はがき、だれに[送|おく]ろうか？"],
      ask: [["Tu collectionnes les timbres ?","ルモは[切手|きって]を[集|あつ]めてるの？"],["Oui ! Mon préféré, c’est un tout petit Paris avec un grand ciel bleu.","うん！ お[気|き]に[入|い]りは、ちっちゃなパリに[大|おお]きな[青空|あおぞら]の[切手|きって]だよ。"]],
      branches: [
        [["À ma famille.","[家族|かぞく]に。"],
          ["Belle idée ! Qu’est-ce qu’on écrit ?","いいね！ なんて[書|か]こう？"], [
            [["« Bisous de Paris ! »","「パリからキスを[送|おく]るよ！」"],["Je dessine plein de petits cœurs autour !","まわりに[小|ちい]さなハートをいっぱいかくよ！"]],
            [["« Vous me manquez ! »","「みんなに[会|あ]いたいよ！」"],["On ajoute une photo où on leur fait coucou !","ふたりで[手|て]をふってる[写真|しゃしん]も[入|い]れよう。"]]
          ]],
        [["À nous deux !","[自分|じぶん]たちふたりに！"],
          ["Une surprise pour le retour ! On dessine quoi sous l’Arc ?","[帰|かえ]ってからのお[楽|たの]しみだね！ [門|もん]の[下|した]に[何|なに]をかく？"], [
            [["Nos deux silhouettes.","ふたりの[影|かげ]。"],["Je reconnais la mienne à mes petites oreilles !","[小|ちい]さな[耳|みみ]で、ぼくの[影|かげ]がわかるよ！"]],
            [["Une porte secrète.","[秘密|ひみつ]のドア。"],["Je dessine la clé au dos de la carte. Ne la perds pas !","はがきの[裏|うら]にかぎをかいておくね。なくさないでね！"]]
          ]]
      ]
    }
  ],
  everyday: [
    {
      id: "today", title: "[今日|きょう]の[気分|きぶん]",
      open: ["Comment ça va aujourd’hui ?","[今日|きょう]はどんな[気分|きぶん]？"],
      ask: [["Ça va, Lumo ?","ルモは[元気|げんき]？"],["Oui ! J’aime bien discuter avec toi.","うん！ きみとおしゃべりするの、[好|す]きなんだ。"]],
      branches: [
        [["Super bien !","すっごく[元気|げんき]！"],
          ["Génial ! On fait quoi pour fêter ça ?","やった！ お[祝|いわ]いに[何|なに]する？"], [
            [["On danse !","おどろう！"],["Un, deux, trois… Oups, je tourne dans le mauvais sens !","いち、に、さん……あっ、[逆|ぎゃく]に[回|まわ]っちゃった！"]],
            [["Tape dans ma main !","ハイタッチ！"],["Clac ! Encore une fois, de l’autre main !","パチン！ [反対|はんたい]の[手|て]でもう[一回|いっかい]！"]]
          ]],
        [["Bof, pas trop.","うーん、いまいち。"],
          ["Oh… Tu veux qu’on fasse une pause ?","そっか……ちょっと[休|やす]む？"], [
            [["Oui, reste avec moi.","うん、そばにいて。"],["Bien sûr. Je reste là, tout près.","もちろん。すぐそばにいるよ。"]],
            [["Je préfère rire un peu.","ちょっと[笑|わら]いたいな。"],["Regarde ! Je peux toucher mon nez avec ma langue… ou presque !","[見|み]て！ [舌|した]が[鼻|はな]に[届|とど]くよ……あとちょっとで！"]]
          ]]
      ]
    },
    {
      id: "weather", title: "[空|そら]を[見|み]てみよう",
      open: ["Il fait beau chez toi ou il pleut ?","そっちは[晴|は]れ？ それとも[雨|あめ]？"],
      ask: [["Tu aimes la pluie ?","ルモは[雨|あめ]が[好|す]き？"],["Oui, surtout le bruit des gouttes sur mon parapluie.","うん、[傘|かさ]に[当|あ]たる[雨|あめ]の[音|おと]がとくにね。"]],
      branches: [
        [["Il y a du soleil.","おひさまが[出|で]てるよ。"],
          ["Chouette ! On joue avec nos ombres ?","いいね！ [影|かげ]で[遊|あそ]ぶ？"], [
            [["Je fais un lapin.","うさぎを[作|つく]るよ。"],["Ces longues oreilles ! Moi, je fais un petit lapin.","お[耳|みみ]が[長|なが]い！ ぼくは[子|こ]うさぎにするね。"]],
            [["J’attrape ton ombre !","ルモの[影|かげ]をつかまえる！"],["Trop tard, un nuage vient de la cacher !","ざんねん、[今|いま]ちょうど[雲|くも]が[隠|かく]しちゃった！"]]
          ]],
        [["Il pleut.","[雨|あめ]だよ。"],
          ["Ploc, ploc ! On sort ou on reste ici ?","ぽつ、ぽつ！ [外|そと]に[行|い]く？ ここにいる？"], [
            [["On met nos bottes !","[長靴|ながぐつ]をはこう！"],["Je cherche la plus grande flaque !","いちばん[大|おお]きな[水|みず]たまりを[探|さが]すぞ！"]],
            [["On regarde par la fenêtre.","[窓|まど]から[見|み]てよう。"],["Tu vois les deux gouttes ? Elles font la course !","[雨|あめ]のしずくがふたつ、[見|み]える？ かけっこしてるよ！"]]
          ]]
      ]
    },
    {
      id: "playtime", title: "[何|なに]して[遊|あそ]ぶ？",
      open: ["Tu veux jouer à quoi ?","[何|なに]して[遊|あそ]びたい？"],
      ask: [["Tu sais perdre ?","[負|ま]けても[平気|へいき]？"],["Oui… mais je demande toujours une autre partie !","うん……でもいつも「もう[一回|いっかい]！」ってお[願|ねが]いするよ！"]],
      branches: [
        [["À cache-cache !","かくれんぼ！"],
          ["D’accord ! Qui compte jusqu’à dix ?","いいよ！ [十|じゅう]まで[数|かぞ]えるのはどっち？"], [
            [["C’est moi qui compte !","こっちが[数|かぞ]えるよ！"],["Je me cache derrière le rideau. Oups, je l’ai dit !","カーテンの[後|うし]ろに[隠|かく]れるね。あっ、[言|い]っちゃった！"]],
            [["À toi de compter !","ルモが[数|かぞ]えて！"],["Huit, neuf, dix ! J’arrive !","はち、きゅう、じゅう！ もう[探|さが]しに[行|い]くよ！"]]
          ]],
        [["Aux cartes !","トランプ！"],
          ["Je mélange les cartes. Tu en veux combien ?","カードを[切|き]るね。[何枚|なんまい]ほしい？"], [
            [["Trois, s’il te plaît.","[三枚|さんまい]お[願|ねが]い。"],["Un, deux, trois… Tiens, la quatrième, c’est ma carte de bibliothèque !","いち、に、さん……あれ、[四枚目|よんまいめ]はぼくの[図書館|としょかん]のカードだ！"]],
            [["Cinq cartes !","[五枚|ごまい]！"],["Voilà ! Hé, tu me montres ton jeu sans faire exprès !","はい！ あっ、[手|て]の[中|なか]のカードが[見|み]えちゃってるよ！"]]
          ]]
      ]
    },
    {
      id: "sports", title: "[体|からだ]を[動|うご]かそう",
      open: ["Tu préfères le foot ou la natation ?","サッカーと[水泳|すいえい]、どっちが[好|す]き？"],
      ask: [["Tu fais du sport, toi ?","ルモはスポーツしてる？"],["Je cours chaque matin après mon réveil à roulettes !","[毎朝|まいあさ]、[車輪|しゃりん]つきの[目覚|めざ]まし[時計|どけい]を[追|お]いかけて[走|はし]ってるよ！"]],
      branches: [
        [["Le foot !","サッカー！"],
          ["On fait une équipe ! Tu veux jouer où ?","チームを[組|く]もう！ どのポジションがいい？"], [
            [["Dans les buts.","ゴールを[守|まも]るよ。"],["Avec toi dans les buts, je peux partir à l’attaque !","きみがゴールを[守|まも]ってくれたら、ぼくは[攻|せ]めに[行|い]けるね！"]],
            [["Je veux marquer !","ゴールを[決|き]めたい！"],["Je te fais une passe… et but !","パスするよ……ゴール！"]]
          ]],
        [["La natation.","[水泳|すいえい]だよ。"],
          ["À la piscine, tu nages comment ?","プールではどんな[泳|およ]ぎ[方|かた]をする？"], [
            [["Sur le dos.","[背泳|せおよ]ぎだよ。"],["C’est pratique pour regarder les nuages !","[雲|くも]をながめるのにぴったりだね！"]],
            [["Comme une grenouille.","カエルみたいに。"],["Alors je fais le bruit ! Coâ, coâ !","じゃあぼくは[鳴|な]き[声|ごえ]をやる！ ケロ、ケロ！"]]
          ]]
      ]
    },
    {
      id: "reading", title: "[本|ほん]をひらくと",
      open: ["Tu aimes lire quoi ?","どんな[本|ほん]を[読|よ]むのが[好|す]き？"],
      ask: [["Tu lis avant de dormir ?","[寝|ね]る[前|まえ]に[本|ほん]を[読|よ]む？"],["Oui, et parfois mon livre devient mon oreiller !","うん、ときどき[本|ほん]がまくらになっちゃう！"]],
      branches: [
        [["Des bandes dessinées.","マンガだよ。"],
          ["Oh, une BD ! Tu regardes quoi en premier ?","わあ、マンガ！ [最初|さいしょ]にどこを[見|み]る？"], [
            [["Les dessins !","[絵|え]だよ！"],["Moi, je cherche les petits détails au fond de la case.","ぼくはコマの[奥|おく]の、[細|こま]かいところを[探|さが]すよ。"]],
            [["Les bulles.","ふきだしだよ。"],["Je lis chaque bulle avec une voix différente !","ぼく、ふきだしごとに[声|こえ]を[変|か]えて[読|よ]むんだ！"]]
          ]],
        [["Des histoires de pirates !","[海賊|かいぞく]のお[話|はなし]！"],
          ["À bord, on a besoin de toi ! Tu veux faire quoi ?","[船|ふね]にはきみの[力|ちから]が[必要|ひつよう]だ！ [何|なに]をしたい？"], [
            [["Je tiens la barre.","かじを[取|と]るよ。"],["Alors je grimpe en haut du mât. Terre en vue !","じゃあぼくはマストに[登|のぼ]るね。[陸|りく]が[見|み]えたぞ！"]],
            [["Je lis la carte.","[地図|ちず]を[読|よ]むよ。"],["Ah, c’est une île ! Je croyais que c’était une tache.","あっ、それ[島|しま]か！ ぼくはしみだと[思|おも]ってた。"]]
          ]]
      ]
    },
    {
      id: "music", title: "[音楽|おんがく]のじかん",
      open: ["On fait de la musique ensemble ?","いっしょに[音楽|おんがく]をやってみる？"],
      ask: [["Tu joues d’un instrument ?","[楽器|がっき]は[何|なに]かできる？"],["Un peu de piano. Je connais trois notes !","ピアノをちょっと。[三|みっ]つの[音|おと]を[知|し]ってるよ！"]],
      branches: [
        [["Je veux chanter !","[歌|うた]いたい！"],
          ["Je t’écoute ! Une chanson douce ou une chanson qui bouge ?","[聞|き]かせて！ やさしい[歌|うた]？ ノリノリの[歌|うた]？"], [
            [["Une chanson douce.","やさしい[歌|うた]。"],["Je ferme les yeux… Je ne dors pas, j’écoute !","[目|め]を[閉|と]じて……[寝|ね]てないよ、[聞|き]いてるんだ！"]],
            [["Une chanson qui bouge !","ノリノリの[歌|うた]！"],["Mes pieds dansent tout seuls !","[足|あし]が[勝手|かって]におどりだすよ！"]]
          ]],
        [["Je marque le rythme.","リズムをとるよ。"],
          ["Avec les mains ou avec les pieds ?","[手|て]で？ それとも[足|あし]で？"], [
            [["Je tape dans mes mains.","[手|て]をたたくよ。"],["Clap, clap… Je te suis !","パン、パン……ぼくも[合|あ]わせるね！"]],
            [["Je tape du pied.","[足|あし]を[鳴|な]らすよ。"],["Boum, boum ! On dirait un éléphant qui danse.","ドン、ドン！ ゾウがおどってるみたいだね。"]]
          ]]
      ]
    },
    {
      id: "pets", title: "[犬|いぬ]と[猫|ねこ]",
      open: ["Tu préfères les chiens ou les chats ?","[犬|いぬ]と[猫|ねこ]、どっちが[好|す]き？"],
      ask: [["Tu sais imiter un chat ?","[猫|ねこ]のまね、できる？"],["Miaou ! Alors, tu y as cru ?","ニャー！ どう？ [本物|ほんもの]かと[思|おも]った？"]],
      branches: [
        [["Les chiens !","[犬|いぬ]！"],
          ["Un chiot arrive en courant ! Tu lui proposes quoi ?","[子犬|こいぬ]が[走|はし]ってきたよ！ [何|なに]して[遊|あそ]ぶ？"], [
            [["On joue à la balle.","ボールで[遊|あそ]ぼう。"],["Il rapporte la balle… et ma chaussette !","ボールを[持|も]ってきてくれたよ……ぼくのくつ[下|した]も！"]],
            [["On va se promener.","おさんぽに[行|い]こう。"],["Il s’arrête à chaque arbre. Ça va être une longue balade !","[木|き]があるたびに[立|た]ち[止|ど]まるよ。[長|なが]いおさんぽになりそう！"]]
          ]],
        [["Les chats !","[猫|ねこ]！"],
          ["Le chat dort. Tu devines où ?","[猫|ねこ]がお[昼寝|ひるね]してるよ。どこだと[思|おも]う？"], [
            [["Dans une boîte ?","[箱|はこ]の[中|なか]？"],["Oui, dans la plus petite ! Sa queue dépasse.","うん、いちばん[小|ちい]さな[箱|はこ]の[中|なか]！ しっぽがはみ[出|で]てる。"]],
            [["Sur ton lit ?","ルモのベッドの[上|うえ]？"],["Oui, en plein milieu ! Il me reste un tout petit coin.","うん、ど[真|ま]ん[中|なか]！ ぼくの[場所|ばしょ]はすみっこにちょっぴり。"]]
          ]]
      ]
    },
    {
      id: "drawing", title: "[絵|え]をかこう",
      open: ["J’ai du papier. Qu’est-ce qu’on dessine ?","[紙|かみ]があるよ。[何|なに]をかこうか？"],
      ask: [["Quelle est ta couleur préférée ?","ルモのいちばん[好|す]きな[色|いろ]は？"],["Le bleu, celui du ciel juste après la pluie.","[青|あお]だよ。[雨|あめ]あがりの[空|そら]の[青|あお]。"]],
      branches: [
        [["Je te dessine, toi !","ルモの[絵|え]をかくよ！"],
          ["Moi ? Je prends quelle pose ?","ぼく？ どんなポーズがいい？"], [
            [["Fais un grand sourire !","にっこり[笑|わら]って！"],["J’ai souri si fort que j’ai fermé les yeux !","にっこりしすぎて、[目|め]をつぶっちゃった！"]],
            [["Ne bouge plus !","そのまま[動|うご]かないで！"],["D’accord… Même mes moustaches ne bougent plus !","わかった……ひげもぴくりと[動|うご]かないよ！"]]
          ]],
        [["Une maison.","おうち。"],
          ["Notre maison aura un grand jardin. On y met quoi ?","ぼくたちの[家|いえ]には[広|ひろ]い[庭|にわ]があるよ。[何|なに]を[置|お]く？"], [
            [["Une balançoire.","ブランコ。"],["Je dessine deux sièges pour qu’on se balance ensemble !","ふたりでこげるように、[座|すわ]るところをふたつかくね！"]],
            [["Des fleurs de toutes les couleurs.","いろんな[色|いろ]の[花|はな]。"],["Je dessine les abeilles et toi, les papillons !","ぼくはハチをかくね。きみはチョウをお[願|ねが]い！"]]
          ]]
      ]
    },
    {
      id: "morning", title: "[朝|あさ]のおめざめ",
      open: ["Le matin, tu te lèves tout de suite ?","[朝|あさ]はすぐに[起|お]きる？"],
      ask: [["Qu’est-ce qui te réveille, toi ?","ルモは[何|なに]で[目|め]がさめるの？"],["Mon réveil ! Il sonne et il se sauve sous le lit.","[目覚|めざ]まし[時計|どけい]だよ！ [鳴|な]ってからベッドの[下|した]に[逃|に]げるんだ。"]],
      branches: [
        [["Oui, tout de suite !","うん、すぐに！"],
          ["Déjà debout ! Tu fais quoi en premier ?","もう[起|お]きたの！ まず[何|なに]する？"], [
            [["J’ouvre les rideaux.","カーテンを[開|あ]ける。"],["Bonjour, le soleil ! Bonjour, les voisins !","おはよう、おひさま！ おはよう、ご[近所|きんじょ]さん！"]],
            [["Je m’étire.","のびをするよ。"],["Moi aussi ! Encore un peu et je touche le plafond !","ぼくも！ あとちょっとで[天井|てんじょう]に[届|とど]きそう！"]]
          ]],
        [["Non, je reste au lit.","ううん、まだベッドにいるよ。"],
          ["Sous la couette, on est bien ! Encore combien de temps ?","ふとんの[中|なか]って[気持|きも]ちいいよね！ あとどれくらい？"], [
            [["Juste cinq minutes.","あと[五分|ごふん]だけ。"],["C’est ce que je dis… trois fois de suite !","ぼくもそう[言|い]うんだ……[続|つづ]けて[三回|さんかい]も！"]],
            [["Une heure !","[一時間|いちじかん]！"],["Alors, bonne nuit… euh, bonjour !","じゃあ、おやすみ……じゃなかった、おはよう！"]]
          ]]
      ]
    },
    {
      id: "school", title: "[学校|がっこう]の[休|やす]み[時間|じかん]",
      open: ["À la récré, tu préfères courir ou discuter ?","[休|やす]み[時間|じかん]は[走|はし]りたい？ おしゃべりしたい？"],
      ask: [["Tu aimes l’école ?","ルモは[学校|がっこう]が[好|す]き？"],["Oui ! J’aime surtout les expériences en classe.","うん！ とくに[授業|じゅぎょう]で[実験|じっけん]をするのが[好|す]き。"]],
      branches: [
        [["J’aime courir.","[走|はし]るのが[好|す]き。"],
          ["On fait la course ! Où est la ligne d’arrivée ?","かけっこしよう！ ゴールはどこ？"], [
            [["Au bout de la cour.","[校庭|こうてい]のはし。"],["C’est loin ! Je vais garder un peu d’énergie pour la fin.","[遠|とお]いなあ！ [最後|さいご]まで[力|ちから]を[残|のこ]しておこうっと。"]],
            [["Juste ici !","ここだよ！"],["Un pas… Égalité !","いっぽ……[引|ひ]き[分|わ]けだ！"]]
          ]],
        [["J’aime discuter.","おしゃべりが[好|す]き。"],
          ["Moi aussi. On s’installe où pour bavarder ?","ぼくも。どこに[座|すわ]っておしゃべりしようか？"], [
            [["Sur le banc.","ベンチにしよう。"],["Je te fais de la place. Viens à côté de moi !","[場所|ばしょ]をあけるよ。ぼくのとなりにおいで！"]],
            [["Sous le grand arbre.","[大|おお]きな[木|き]の[下|した]。"],["Chut… Les oiseaux écoutent notre conversation !","しーっ……[鳥|とり]たちがぼくたちの[話|はなし]を[聞|き]いてるよ！"]]
          ]]
      ]
    },
    {
      id: "sleep", title: "[寝|ね]る[前|まえ]に",
      open: ["C’est l’heure de dormir. Tu as sommeil ?","もう[寝|ね]る[時間|じかん]だよ。ねむい？"],
      ask: [["Tu parles en dormant ?","[寝言|ねごと]を[言|い]うことある？"],["On m’a dit que je chantais !","ぼく、[寝|ね]ながら[歌|うた]ってるんだって！"]],
      branches: [
        [["Oui, un peu.","うん、ちょっとね。"],
          ["Je baisse la voix. Je laisse la lumière ?","[小|ちい]さな[声|こえ]で[話|はな]すね。[電気|でんき]はつけておく？"], [
            [["Juste la petite lampe.","ちいさなランプだけね。"],["Voilà. On dirait une petite lune.","はい。ちいさなお[月|つき]さまみたいだね。"]],
            [["Tu peux tout éteindre.","ぜんぶ[消|け]していいよ。"],["Clic ! Fais de beaux rêves.","カチッ！ いい[夢|ゆめ]を[見|み]てね。"]]
          ]],
        [["Pas du tout !","ちっとも！"],
          ["Alors, on compte les moutons ou les étoiles ?","じゃあ、ヒツジを[数|かぞ]える？ それとも[星|ほし]？"], [
            [["Les moutons.","ヒツジ。"],["Un mouton, deux moutons… Le troisième dort déjà !","[一匹|いっぴき]、[二匹|にひき]……[三匹目|さんびきめ]はもう[寝|ね]てるよ！"]],
            [["Les étoiles.","[星|ほし]。"],["Oh, une étoile filante ! J’ai perdu le compte.","あっ、[流|なが]れ[星|ぼし]！ いくつまで[数|かぞ]えたか[忘|わす]れちゃった。"]]
          ]]
      ]
    },
    {
      id: "sounds", title: "[耳|みみ]をすませて",
      open: ["Toc, toc ! Tu as entendu ce bruit ?","トントン！ [今|いま]の[音|おと]、[聞|き]こえた？"],
      ask: [["Quel bruit te fait rire ?","ルモはどんな[音|おと]で[笑|わら]っちゃう？"],["Le bruit de mes chaussures quand elles sont mouillées !","ぬれたくつで[歩|ある]くときの[音|おと]！"]],
      branches: [
        [["Oui, ça vient de dehors.","うん、[外|そと]から[聞|き]こえるよ。"],
          ["On regarde par la fenêtre. Qu’est-ce que tu vois ?","[窓|まど]から[見|み]てみよう。[何|なに]が[見|み]える？"], [
            [["Un oiseau !","[鳥|とり]だ！"],["Il tape sur la vitre avec son bec. Toc, toc !","くちばしで[窓|まど]をつついてる。トントン！"]],
            [["Une branche.","[木|き]の[枝|えだ]だよ。"],["À chaque coup de vent, elle frappe à la fenêtre !","[風|かぜ]がふくたびに、[窓|まど]をノックしてるね！"]]
          ]],
        [["Non, je n’ai rien entendu.","ううん、[何|なに]も[聞|き]こえなかった。"],
          ["Je peux refaire le bruit. Avec quoi ?","ぼくが[音|おと]をまねしてみるね。[何|なに]を[使|つか]おう？"], [
            [["Avec tes doigts.","[指|ゆび]で。"],["Un doigt, puis deux, puis trois… On dirait la pluie !","[指|ゆび]を[一本|いっぽん]、[二本|にほん]、[三本|さんぼん]……[雨|あめ]みたいだ！"]],
            [["Avec ta voix.","[声|こえ]で。"],["Toc, toc… Oups, j’ai le hoquet !","トントン……あれっ、しゃっくりが[出|で]ちゃった！"]]
          ]]
      ]
    }
  ],
  magic: [
    {
      id: "clouds", title: "くものおうち",
      open: ["On habite sur un nuage. On construit quoi ?","くもの[上|うえ]にすむよ。なにを[作|つく]ろう？"],
      ask: [["Sur un nuage, où serait ton lit ?","くもの[上|うえ]なら、ルモのベッドはどこ？"],["Sous mon oreiller ! Ici, tout est moelleux.","まくらの[下|した]だよ！ ここはどこもふかふかなんだ。"]],
      branches: [
        [["Un grand toboggan !","おおきなすべり[台|だい]！"],
          ["J’y monte ! On glisse jusqu’où ?","のぼったよ！ どこまですべる？"], [
            [["Jusqu’à la mer !","[海|うみ]まで！"],["Plouf ! Un poisson me chatouille !","ぽちゃん！ おさかながくすぐるよ！"]],
            [["Jusqu’à Paris !","パリまで！"],["Oups ! On a atterri dans une fontaine.","あれっ！ ふんすいに[着|つ]いちゃった。"]]
          ]],
        [["Un petit jardin.","ちいさなお[庭|にわ]。"],
          ["J’ai deux graines. La rouge ou la bleue ?","たねがふたつあるよ。[赤|あか]と[青|あお]、どっち？"], [
            [["La rouge.","[赤|あか]いほう。"],["Tiens, une fraise aussi grosse que moi !","わっ、ぼくとおなじくらいおおきないちご！"]],
            [["La bleue.","[青|あお]いほう。"],["Il pousse des parapluies. Pratique !","かさが[生|は]えてきたよ。べんり！"]]
          ]]
      ]
    },
    {
      id: "dragon", title: "ドラゴンのくしゃみ",
      open: ["Un petit dragon éternue. Tu fais quoi ?","ちびドラゴンがくしゃみしてる。どうする？"],
      ask: [["Tu parles aux dragons ?","ルモはドラゴンと[話|はな]せる？"],["Je sais dire bonjour. Ça fait « atchoum » !","こんにちはなら[言|い]えるよ。「ハクション！」ってね。"]],
      branches: [
        [["Je lui donne un mouchoir.","ハンカチをわたすよ。"],
          ["Il est trop petit ! Tu as autre chose ?","ちいさすぎるよ！ ほかになにかある？"], [
            [["Une nappe !","テーブルクロス！"],["Merci ! Il se mouche et tout le village applaudit.","ありがとう！ [鼻|はな]をかんだら[村|むら]じゅうがはくしゅした！"]],
            [["Cette couverture !","このもうふ！"],["Il s’est endormi dessous. Chut…","もぐってねちゃった。しーっ……。"]]
          ]],
        [["Je lui dis « à tes souhaits » !","「おだいじに」っていうよ！"],
          ["Il te répond avec de la fumée. Tu vois quoi ?","けむりでおへんじだ。なにに[見|み]える？"], [
            [["Un cœur.","ハート。"],["Je crois qu’il t’aime bien !","きみのこと、[気|き]に[入|い]ったみたい！"]],
            [["Un chat.","ねこ。"],["Oh ! Un chat qui éternue aussi !","わっ！ ねこまでくしゃみしてる！"]]
          ]]
      ]
    },
    {
      id: "tiny", title: "ちいさくなったら",
      open: ["On a la taille d’une fourmi ! On va où ?","アリとおなじおおきさになったよ！ どこへいく？"],
      ask: [["Ça te fait peur d’être aussi petit qu’une fourmi ?","アリくらい[小|ちい]さくなるの、こわい？"],["Un peu. Ta main, s’il te plaît !","ちょっとね。[手|て]、つないで！"]],
      branches: [
        [["Dans une fleur.","お[花|はな]のなか。"],
          ["Ça sent bon ! On attend qui ?","いいにおい！ だれをまとうか？"], [
            [["Une abeille.","みつばち。"],["Voilà notre taxi ! Il bourdonne déjà.","タクシーがきた！ もうブンブンいってる。"]],
            [["Un papillon.","ちょうちょ。"],["Il nous prête ses ailes. À toi de voler !","はねをかしてくれた。[今度|こんど]はきみがとぶ[番|ばん]だよ！"]]
          ]],
        [["Dans une poche !","ポケットのなか！"],
          ["Il y a un tunnel ! On y va ?","トンネルがあるよ！ [入|はい]ってみる？"], [
            [["Oui, suis-moi !","うん、ついてきて！"],["J’arrive ! Oh, c’est l’autre poche !","いくよ！ あっ、はんたいのポケットだ！"]],
            [["Non, on reste ici.","ううん、ここにいよう。"],["Alors, je nous fais un canapé en coton.","じゃあ、わたでソファーをつくるね。"]]
          ]]
      ]
    },
    {
      id: "moon", title: "お[月|つき]さまのわすれもの",
      open: ["La lune a perdu quelque chose. Tu vois quoi ?","お[月|つき]さまがなにかなくしたって。なにが[見|み]える？"],
      ask: [["Tu connais la lune ?","お[月|つき]さまとしりあい？"],["Oui ! Elle me lit une histoire chaque soir.","うん！ [毎晩|まいばん]おはなしを[読|よ]んでくれるよ。"]],
      branches: [
        [["Une chaussette !","くつした！"],
          ["Elle est immense ! On la remonte comment ?","とってもおおきい！ どうやって[上|うえ]にとどける？"], [
            [["Avec un ballon.","ふうせんで。"],["Elle flotte ! On dirait un poisson géant.","うかんだ！ おおきなさかなみたい。"]],
            [["Avec une fusée.","ロケットで。"],["Trois, deux, un… La lune a les pieds au chaud !","さん、に、いち……お[月|つき]さまの[足|あし]がぽかぽか！"]]
          ]],
        [["Une petite dent.","ちいさな[歯|は]。"],
          ["Une dent de lait ! On la met où ?","こどもの[歯|は]だ！ どこにおこう？"], [
            [["Sous son oreiller.","まくらの[下|した]。"],["La petite souris va devoir apprendre à voler.","[歯|は]をとりにくるねずみさん、とぶれんしゅうがいるね。"]],
            [["Dans le ciel.","[空|そら]に。"],["Regarde ! Une étoile de plus !","みて！ お[星|ほし]さまがひとつふえたよ！"]]
          ]]
      ]
    },
    {
      id: "invisible", title: "とうめいマント",
      open: ["J’ai une cape magique. Tu veux l’essayer ?","まほうのマントがあるよ。きてみる？"],
      ask: [["De quelle couleur est ta cape magique ?","ルモのまほうのマントはなんいろ？"],["Mystère ! Même la cape est invisible.","なぞだよ！ マントまでとうめいなんだ。"]],
      branches: [
        [["Oui, à moi !","うん、かして！"],
          ["Je ne te vois plus ! Tu es où ?","きみが[見|み]えない！ どこ？"], [
            [["Derrière toi !","ルモのうしろ！"],["Ah ! J’ai fait un bond jusqu’au plafond !","うわっ！ びっくりしててんじょうまでとんじゃった！"]],
            [["À côté de toi.","となりだよ。"],["Alors, c’est toi qui me tiens la patte !","じゃあ、ぼくと[手|て]をつないでいるのはきみだね！"]]
          ]],
        [["À toi d’abord !","ルモ、[先|さき]にどうぞ！"],
          ["Tu vois encore quelque chose ?","まだなにか[見|み]える？"], [
            [["Tes oreilles !","ルモの[耳|みみ]！"],["Zut ! Elles dépassent toujours.","しまった！ いつもはみだしちゃうんだ。"]],
            [["Rien du tout.","なにも。"],["Super ! Même moi, je ne vois plus mes pieds !","やった！ じぶんの[足|あし]まで[見|み]えなくなった！"]]
          ]]
      ]
    },
    {
      id: "letter", title: "ひみつの[手紙|てがみ]",
      open: ["Une lettre sans adresse ! On l’ouvre ?","あてなのない[手紙|てがみ]だ！ あける？"],
      ask: [["Qui écrit avec une plume dorée ?","きんいろの[羽|はね]ペンをつかうのはだれ？"],["Mon ami le hibou. Il écrit la nuit.","ともだちのフクロウだよ。[夜|よる]に[手紙|てがみ]をかくんだ。"]],
      branches: [
        [["On cherche le destinataire.","だれあてかさがそう。"],
          ["Il y a une empreinte ! De quel animal ?","あしあとがあるよ！ なんのどうぶつかな？"], [
            [["D’un ours.","くま。"],["Un ours en pyjama nous fait signe !","パジャマのくまが[手|て]をふってる！"]],
            [["D’un oiseau.","とり。"],["Un pigeon arrive avec un stylo pour signer.","ハトがサインするためにペンをもってきたよ。"]]
          ]],
        [["Regardons le dos de l’enveloppe.","ふうとうのうらをみよう。"],
          ["C’est pour nous ! Tu veux lire ou écouter ?","ぼくたちあてだ！ [読|よ]む？ それとも[聞|き]く？"], [
            [["Je lis !","よむよ！"],["« Venez au bal ! » Vite, mes chaussures !","「ぶとうかいにきてね！」だって。いそいで、ぼくのくつ！"]],
            [["Je t’écoute.","ルモがよんで。"],["« Un bisou pour vous deux ! » Et voilà !","「ふたりにキスをおくります！」ほら、ちゅっ！"]]
          ]]
      ]
    },
    {
      id: "stars", title: "[星|ほし]をつないで",
      open: ["Relie ces étoiles avec ton doigt. Tu vois quoi ?","あの[星|ほし]を[指|ゆび]でつないでみて。[何|なに]が[見|み]える？"],
      ask: [["Tu vois quoi dans les étoiles, Lumo ?","ルモには[星|ほし]が[何|なに]に[見|み]える？"],["Une patte ! Regarde, là, les quatre petits coussinets !","どうぶつの[足|あし]！ ほら、あそこに[小|ちい]さな[肉球|にくきゅう]がよっつ！"]],
      branches: [
        [["Un chat avec une longue queue.","しっぽの[長|なが]いねこ。"],
          ["Oh, sa queue bouge ! Qu’est-ce qu’il regarde ?","あっ、しっぽが[動|うご]いた！ [何|なに]を[見|み]てるのかな？"], [
            [["Une souris, là-bas !","あそこにいるねずみ！"],["Elle se cache derrière une étoile. On voit ses oreilles !","[星|ほし]のうしろに[隠|かく]れたよ。[耳|みみ]が[見|み]えてる！"]],
            [["Il nous regarde !","こっちを[見|み]てるよ！"],["Je lui fais coucou… Oh, il cligne des yeux !","[手|て]を[振|ふ]ってみるね……あっ、まばたきした！"]]
          ]],
        [["Une grande casserole !","[大|おお]きなおなべ！"],
          ["Et si on faisait la cuisine avec ? On prépare quoi ?","あれで[料理|りょうり]したらどうかな？ [何|なに]を[作|つく]る？"], [
            [["Une soupe aux étoiles.","[星|ほし]のスープ。"],["Je goûte… Hé, ma langue brille dans le noir !","[味見|あじみ]してみるね……あっ、[暗|くら]いところでぼくの[舌|した]が[光|ひか]ってる！"]],
            [["Du pop-corn !","ポップコーン！"],["Pop, pop ! Voilà d’où viennent les étoiles filantes !","ポン、ポン！ [流|なが]れ[星|ぼし]って、こうやってできるんだ！"]]
          ]]
      ]
    },
    {
      id: "time-machine", title: "タイムマシン",
      open: ["Ma machine à voyager dans le temps marche ! On va quand ?","タイムマシンが[動|うご]いたよ！ いつの[時代|じだい]に[行|い]く？"],
      ask: [["Comment on rentre avec ta machine à voyager dans le temps ?","タイムマシンでどうやっておうちに[帰|かえ]るの？"],["On appuie sur le bouton en forme de maison. Facile !","おうちの[形|かたち]のボタンを[押|お]すんだ。かんたんだよ！"]],
      branches: [
        [["Au temps des dinosaures !","[恐竜|きょうりゅう]の[時代|じだい]！"],
          ["Un bébé dinosaure nous suit ! Il veut quoi ?","[赤|あか]ちゃん[恐竜|きょうりゅう]がついてくる！ [何|なに]がしたいのかな？"], [
            [["Il veut jouer au ballon.","ボールで[遊|あそ]びたいんだよ。"],["Quel tir ! Il a marqué un but avec sa queue !","すごいシュート！ しっぽでゴールを[決|き]めたよ！"]],
            [["Il cherche sa famille.","[家族|かぞく]を[探|さが]してるんだよ。"],["Là, des traces de pas géantes ! Suivons-les.","あそこに[大|おお]きな[足跡|あしあと]がある！ たどってみよう。"]]
          ]],
        [["Dans cent ans !","１００[年後|ねんご]！"],
          ["Regarde, les rues sont dans le ciel ! On se déplace comment ?","[見|み]て、[空|そら]に[道|みち]があるよ！ [何|なに]に[乗|の]っていく？"], [
            [["À vélo volant !","[空|そら][飛|と]ぶ[自転車|じてんしゃ]！"],["Il suffit de pédaler pour monter. Attention aux oiseaux !","ペダルをこぐだけで[上|あ]がるよ。[鳥|とり]に[気|き]をつけて！"]],
            [["En bus, comme aujourd’hui.","[今|いま]と[同|おな]じでバス。"],["Comme aujourd’hui ? Le conducteur est un manchot !","[今|いま]と[同|おな]じ？ [運転手|うんてんしゅ]はペンギンだよ！"]]
          ]]
      ]
    },
    {
      id: "castle", title: "お[城|しろ]のひみつの[部屋|へや]",
      open: ["Deux portes dans la tour du château ! Laquelle on ouvre ?","お[城|しろ]の[塔|とう]にドアがふたつ！ どっちを[開|あ]けよう？"],
      ask: [["Tu dormirais dans un château ?","ルモはお[城|しろ]で[寝|ね]てみたい？"],["Oui, dans la tour ! Mais pas le soir où les fantômes répètent.","うん、[塔|とう]の[中|なか]でね！ でも、おばけたちが[練習|れんしゅう]する[夜|よる]はパス。"]],
      branches: [
        [["La porte avec la couronne.","[王冠|おうかん]のついたドア。"],
          ["Un trône minuscule ! Qui est le roi ici ?","ちっちゃな[王様|おうさま]のいすだ！ ここの[王様|おうさま]はだれかな？"], [
            [["Ce hamster !","このハムスター！"],["Sa couronne tombe sur ses yeux quand il salue !","おじぎすると[王冠|おうかん]がずり[落|お]ちて、[目|め]が[隠|かく]れちゃうよ！"]],
            [["Toi, Lumo !","ルモ、きみだよ！"],["Voici ma première loi. Après chaque repas, c’est la récré !","じゃあ[最初|さいしょ]のきまりだよ。ごはんのあとは、[毎回|まいかい][遊|あそ]びの[時間|じかん]！"]]
          ]],
        [["La porte qui chante.","[歌|うた]ってるドア。"],
          ["Des fantômes en pleine répétition ! Tu veux faire quoi ?","おばけたちがリハーサル[中|ちゅう]だ！ きみは[何|なに]をしたい？"], [
            [["Chanter avec eux !","[一緒|いっしょ]に[歌|うた]う！"],["Le refrain est facile. Il faut juste faire « houuu » !","サビはかんたんだよ。「ヒュ〜」って[言|い]うだけ！"]],
            [["Les écouter en silence.","[静|しず]かに[聞|き]くよ。"],["Chut… Même le parquet arrête de grincer.","しーっ……[床|ゆか]までギシギシ[鳴|な]るのをやめたね。"]]
          ]]
      ]
    },
    {
      id: "magic-paint", title: "[魔法|まほう]の[絵|え]の[具|ぐ]",
      open: ["Tout ce qu’on dessine prend vie ! Tu dessines quoi ?","[描|か]いたものがみんな[動|うご]きだすよ！ [何|なに]を[描|か]く？"],
      ask: [["Tu as déjà essayé un pinceau magique ?","まほうの[筆|ふで]を[使|つか]ったことある？"],["Oui. J’ai dessiné mes chaussures et elles sont parties sans moi !","うん。くつを[描|か]いたら、ぼくを[置|お]いて[行|い]っちゃった！"]],
      branches: [
        [["Un petit robot.","[小|ちい]さなロボット。"],
          ["Il ouvre un œil. Quel est son premier mot ?","[片目|かため]を[開|あ]けたよ。[最初|さいしょ]になんて[言|い]うかな？"], [
            [["« Bonjour ! »","「こんにちは！」"],["Bonjour, petit robot ! Oh, il nous serre la main !","こんにちは、ロボットくん！ わあ、ぼくたちと[握手|あくしゅ]してるよ！"]],
            [["« Encore ! »","「もうひとつ！」"],["Ah, il veut un copain. Je lui dessine un chien en métal !","そっか、[友|とも]だちがほしいんだ。[金属|きんぞく]の[犬|いぬ]を[描|か]いてあげよう！"]]
          ]],
        [["Un arbre aux feuilles bleues.","[青|あお]い[葉|は]っぱの[木|き]。"],
          ["Il pousse déjà ! Qu’est-ce qui pend aux branches ?","もう[伸|の]びてる！ [枝|えだ]に[何|なに]がぶらさがってるの？"], [
            [["De petits grelots.","[小|ちい]さな[鈴|すず]。"],["Ding, ding ! Le vent joue de la musique dans ton arbre.","チリン、チリン！ きみの[木|き]で[風|かぜ]が[音楽|おんがく]を[奏|かな]でてるよ。"]],
            [["Des chaussettes rayées.","しましまのくつした。"],["Chouette ! J’en cueille deux pour cet hiver.","やった！ [冬|ふゆ]に[使|つか]うからふたつ[摘|つ]んでいくね。"]]
          ]]
      ]
    },
    {
      id: "ocean", title: "[海|うみ]の[底|そこ]の[窓|まど]",
      open: ["Viens voir par le hublot du sous-marin ! Tu vois quoi ?","[潜水艦|せんすいかん]の[丸|まる]い[窓|まど]をのぞいてごらん！ [何|なに]が[見|み]える？"],
      ask: [["Tu sais parler aux poissons ?","ルモはお[魚|さかな]とおしゃべりできる？"],["Je sais dire bonjour. Ça fait trois petites bulles !","こんにちはなら[言|い]えるよ。[小|ちい]さな[泡|あわ]をみっつ[出|だ]すんだ！"]],
      branches: [
        [["Une pieuvre violette !","むらさきのタコ！"],
          ["Elle nous fait signe ! On lui répond comment ?","こっちに[合図|あいず]してるよ！ どうやってお[返事|へんじ]する？"], [
            [["On agite les bras !","[両手|りょうて]を[振|ふ]ろう！"],["À nous deux, on a quatre bras. Elle en a huit !","ぼくたちふたりで[腕|うで]は４[本|ほん]。タコは８[本|ぽん]もあるよ！"]],
            [["On fait un cœur avec les mains.","[手|て]でハートを[作|つく]ろう。"],["Oh, elle nous en fait quatre à la fois !","あっ、[一度|いちど]にハートをよっつも[作|つく]ってくれたよ！"]]
          ]],
        [["Un coffre dans le sable !","[砂|すな]の[中|なか]に[宝箱|たからばこ]！"],
          ["Le couvercle se soulève… Qu’est-ce qui en sort ?","ふたが[開|ひら]いていくよ……[何|なに]が[出|で]てくるかな？"], [
            [["Un crabe avec un chapeau.","ぼうしをかぶったカニ。"],["Il soulève son chapeau avec sa pince. Quel chic !","はさみでぼうしをちょっと[上|あ]げたよ。おしゃれだね！"]],
            [["Un ruban de bulles.","[泡|あわ]のリボン。"],["Une flèche en bulles ! Elle indique une île au trésor !","[泡|あわ]が[矢印|やじるし]に！ [宝島|たからじま]をさしてるよ！"]]
          ]]
      ]
    },
    {
      id: "wishes", title: "[願|ねが]いがかなう[噴水|ふんすい]",
      open: ["Cette fontaine réalise un vœu. Tu souhaites quoi ?","この[噴水|ふんすい]は[願|ねが]いをひとつかなえてくれるよ。[何|なに]をお[願|ねが]いする？"],
      ask: [["Si tu pouvais faire un vœu, ce serait quoi ?","ルモなら[何|なに]をお[願|ねが]いする？"],["Une poche sans fond pour garder tous nos souvenirs !","ふたりの[思|おも]い[出|で]を[全部|ぜんぶ]しまえる、[底|そこ]なしのポケット！"]],
      branches: [
        [["Comprendre les animaux !","どうぶつのことばがわかるようになりたい！"],
          ["Écoute le pigeon sur le banc. Qu’est-ce qu’il dit ?","ベンチのハトに[耳|みみ]をすませて。なんて[言|い]ってる？"], [
            [["Il demande son chemin.","[道|みち]を[聞|き]いてるよ。"],["Moi qui croyais que les pigeons ne se perdaient jamais !","ハトは[絶対|ぜったい]に[道|みち]に[迷|まよ]わないと[思|おも]ってたよ！"]],
            [["Il raconte une blague !","[冗談|じょうだん]を[言|い]ってるよ！"],["Ah, c’est pour ça que tous les canards rigolent !","あっ、だからカモたちがみんな[笑|わら]ってるんだ！"]]
          ]],
        [["Un jour de plus chaque semaine !","[毎週|まいしゅう]、もう[一日|いちにち]ほしい！"],
          ["Un huitième jour ! On l’appelle comment ?","[八日目|ようかめ]だ！ なんて[呼|よ]ぼうか？"], [
            [["Le jour des copains !","[友|とも]だちの[日|ひ]！"],["Je le note sur mon calendrier. On se retrouve ici !","カレンダーに[書|か]いておくね。ここで[待|ま]ち[合|あ]わせだよ！"]],
            [["Le deuxième dimanche !","ふたつめの[日曜日|にちようび]！"],["Le premier dimanche, on se dira « À dimanche ! »","じゃあ、ひとつめの[日曜日|にちようび]に「また[日曜日|にちようび]にね」って[言|い]おう！"]]
          ]]
      ]
    }
  ]
});
