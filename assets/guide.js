import { frameAt, measured, verified } from './time-scale.js';

const labels = new Map([
  ['egg', '受精卵'], ['heart', '心臓の動き'], ['limbs', '手足の形'],
  ['face','体と顔の形'], ['stretch','身長'], ['move', '体の動き'], ['full','子宮内の大きさ'], ['birth', '誕生'],
]);

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeText = value => String(value).replace(/[&<>"']/g, char => entities[char]);

function growthRecords(growth, comparisons) {
  return growth.map(row => {
    const title = labels.get(row.id) ?? '育ちの記録';
    if (!verified(row)) return `<li>${title}　未照合</li>`;
    const { weekText, lengthText, weightText } = frameAt(growth, comparisons, row.week);
    const values = [weekText, lengthText, weightText].filter(Boolean).join('・');
    return `<li>${title}　照合済み　${escapeText(values)}${row.id==="birth" && row.days===266?"（約266日）":""}（${escapeText(row.source)}）</li>`;
  }).join('');
}

function comparisonRecords(comparisons) {
  const checked = comparisons.filter(measured);
  if (!checked.length) return '<p><strong>比較する実物</strong>　未照合</p>';
  const records = checked.map(item => {
    const values = [];
    if (Number.isFinite(item.lengthMm) && item.lengthMm > 0) values.push(`${item.lengthMm} mm`);
    if (Number.isFinite(item.weightG) && item.weightG > 0) values.push(`${item.weightG} g`);
    return `<li>${escapeText(item.name)}　${values.join('・')}（${escapeText(item.measuredBy)}）</li>`;
  });
  if (checked.length < comparisons.length) records.push('<li>その他の実物　未照合</li>');
  return `<p><strong>比較する実物の測定記録</strong></p><ul class="guide-records">${records.join('')}</ul>`;
}

function bottleGuide(birth) {
  if (!verified(birth) || !Number.isFinite(birth.weightG) || birth.weightG<=0) return '';
  const count=Math.ceil(birth.weightG/500);
  return `<p>500 mLのペットボトルを約${count}本用意します。容器も含めた合計が約${birth.weightG} gになるよう、はかりで確かめながら最後のボトルの水量を調整します。</p>`;
}

export function guideHTML(growth, comparisons) {
  return `
    <section>
      <h3>この時間の問い</h3>
      ${growth.some(verified) ? '' : '<p><strong>教科書の数値は未照合です。</strong> 今は絵で育つ順序や養分の通り道を確かめられます。</p>'}
      <p>「口から食べていないのに、どうして大きくなるのかな？」と問いかけます。虫めがねで粒の通り道をたどり、たい児が子宮の中で、へそのおを通して養分などを受け取って育つことを確かめます。</p>
    </section>
    <section>
      <h3>授業の流れ（45分）</h3>
      <ol>
        <li><strong>5分　見る</strong>　提示画面の小さな点を見せます。「ここから、どれくらいの大きさになって生まれるかな？」</li>
        <li><strong>10分　予想する</strong>　手を広げて大きさを示したり、予想を絵に描いたりします。「何と何を比べれば確かめられる？」</li>
        <li><strong>20分　調べる</strong>　週のダイヤルを進め、止まったところで体の変化を記録します。虫めがねで養分がどこから届くか調べます。</li>
        <li><strong>10分　伝え合う</strong>　へそのおの働きを自分の言葉で説明します。次の時間は、教室のメダカの卵の観察記録と並べ、育つ場所や養分の得方を比べます。</li>
      </ol>
    </section>
    <section>
      <h3>身近な物で確かめる</h3>
      <p>鉛筆で小さな点を打ってみます。先生が紙に小さな穴を開け、光にかざして見せる方法もあります。</p>
      <p>ものさしで測った長さを床にテープで示し、水を入れたペットボトルで重さを体験します。</p>
      ${bottleGuide(growth.find(row=>row.id==='birth'))}
    </section>
    <section>
      <h3>授業や家庭での配慮</h3>
      <p>家族の形や生い立ちはさまざまです。本人や家族の経験を尋ねず、図を一緒に見て「粒はどこを通っていたかな？」と声をかけます。家庭での調べ学習は学級の事情に応じて先生が判断し、個人の記録の提出は求めません。</p>
      <p><strong>「みんな同じ大きさで生まれるの？」</strong><br>「生まれ方や大きさは、一人一人ちがうよ。心配なことは、身近な大人に聞いてね」</p>
      <p>続きから遊べるよう、中断した位置と図鑑のカードをこの端末のブラウザーにだけ保存します。名前や顔、学校名は集めません。</p>
    </section>
    <section>
      <h3>学習指導要領との対応</h3>
      <p>第5学年 B(2)「動物の誕生」ア(イ) では、人が母体内で成長して生まれることを学びます。「イ」では、予想や仮説を基に調べ方を考え、表現します。内容の取扱いに沿い、学習は受精卵から始めます。</p>
      <p>母体内の変化は直接観察しにくいため、ダイヤルを前後に動かして連続した育ちを捉え、魚の卵の成長と関係付けます。</p>
    </section>
    <section>
      <h3>週の数え方と図の見方</h3>
      <p>図鑑の16週・20週を含む全カードに「AIで作った想像図」を使います。</p>
      <p>理科では受精後の週数を使います。妊娠週数は最後の月経が始まった日から数えるため、起点が異なります。</p>
      <p>時期や大きさ、重さには個人差があり、数値は目安です。点と点の間はイメージです。未照合の段階では絵の大きさやダイヤルの間隔から実際の値を読み取れません。母親のシルエットと子宮は縮尺を合わせていません。ものさしは図の上下の長さを基準にしています。丸まった姿と、体を伸ばしたときの長さは異なります。</p>
    </section>
    <section>
      <h3>動物とくらべる</h3>
      <p>メダカは卵の中の養分を使います。提供された教科書の本文では、ふ化までの日数を確認できないため表示していません。左右のつまみは別々に動き、同じ日数を表しません。</p>
      <p>ネズミ、シロイルカ、オランウータンは同書 p.130「動物のおへそ」の例です。つまみを動かして、受精卵、子宮の中で育つようす、生まれたあとの姿を順に見ます。育つ場所、養分の受け取り方、おへその意味に注目します。動物の絵は種類がわかるように描き、体の大きさや成長速度は比較しません。</p>
      <p>動物の番号は観察する順番です。場面の間隔は一定の時間を示しません。「上」はこの図での位置です。細胞は体をつくる小さな単位です。絵は拡大してあり、細胞の数や大きさは実測値ではありません。</p>
      <p><strong>小学生へ</strong>　メダカの目の形は、黒くなる前から見えるかな。水でくらすシロイルカとメダカは、どこで育つかな。</p>
      <p><strong>中学生へ</strong>　初めの細胞分裂（卵割）に注目しよう。メダカとネズミの図で、どの部分が分かれるかな。細胞の数と一つ一つの大きさはどう変わるかな。</p>
      <p>教科書を補う模式図です。哺乳類の初期は共通のモデルで、４番は胚盤胞の断面です。５番の点線は注目する場所です。種ごとの器官の発生時期を示すものではありません。</p>
      <p>メダカの発生図の参考資料　福井県教育総合研究所「遠隔授業システムを用いたサイエンスラボからの配信」、熊本市博物館の理科学習資料「魚の誕生」、Iwamatsu（2004）。初期の細胞分裂は OpenStax Biology 43.6 も参照。</p>
    </section>
    <section>
      <h3>数値の出典と照合の記録</h3>
      <p>p.122 の卵の直径を、受精卵の大きさとして使用（オーナー判断）。資料で確認できない値は表示しません。</p>
      <ul class="guide-records">${growthRecords(growth, comparisons)}</ul>
      ${comparisonRecords(comparisons)}
      <p><strong>参考資料</strong>　文部科学省『小学校学習指導要領（平成29年告示）解説 理科編』第5学年「動物の誕生」、名古屋市科学館「胎児の成長」</p>
    </section>`;
}
