const content = {
  en: {
    title: 'Little Kings International · Director preview',
    skip: 'Skip to content',
    preview: 'Director preview',
    previewLink: 'Review notes',
    navigation: 'Main navigation',
    nav: ['Training', 'Coaches', 'Schedule', 'Results'],
    ask: 'Enquire',
    location: 'Kanagawa, Japan · Table tennis',
    headline: ['Train with', 'Little Kings.'],
    hero: 'Join competitive practice in Japan, work with a coach one-to-one, or bring your club for a joint training visit.',
    heroButtons: ['Train as a player', 'Plan a team visit'],
    visualLabel: '01 / The training table',
    facts: [
      ['Who can join', 'Players of all ages'],
      ['Playing level', 'Competing in a local league or tournament'],
      ['Junior visitors', 'A parent or guardian may be needed depending on age']
    ],
    offers: ['01 / Training options', 'Four ways to train.', 'For competitive players visiting Japan and coaches planning a trip with their club.'],
    programs: [
      ['Join a club practice', 'Train alongside Little Kings players. Tell us where you compete and what you want to work on so we can discuss a suitable group.', 'Ask about a practice'],
      ['1-on-1 coaching clinic', 'Focus on something specific: serve and receive, first attack, footwork, or match tactics. Bring a goal or a situation you struggle with.', 'Ask about a clinic'],
      ['Joint training for teams', 'Plan a visit with your squad. A session could include shared drills, paired practice matches, and a discussion between coaches.', 'Plan a team visit'],
      ['Training camps', 'Spend several days on the table in a structured camp. Ask about future dates and places for individual players or teams.', 'Ask about future camps']
    ],
    offerNote: 'Coaches, language support, session length, fees, and availability are to be confirmed for international visits.',
    method: ['02 / On the table', 'What a practice can look like', 'A sample session for discussion. The format can be adapted to visiting players’ levels and goals.'],
    steps: [
      ['Warm up and find rhythm', 'Footwork and consistency drills.'],
      ['Work on a specific pattern', 'For example, serve, receive, and the first attack.'],
      ['Apply it in matches', 'Practice games with a clear tactical goal.'],
      ['Review one thing to take away', 'Discuss what worked and what to practise next.']
    ],
    coaches: ['03 / People', 'Meet the coaches', 'Featured from Little Kings’ December 2026 camp. Coaching assignments for international visits are to be confirmed.'],
    people: [
      ['Muneaki Mitamura', '三田村 宗明', 'Little Kings club representative. Represented Japan at the 1999 and 2001 World Championships.'],
      ['Ryu Hiruta', '蛭田 龍', 'Japan Girls’ Hopes national team coach. All Japan Cadet doubles champion, with playing experience in Spain and Germany.'],
      ['Yuka Aoki', '青木 優佳', 'Japan Girls’ Hopes national team coach. Developed through Little Kings and went on to compete for Chugoku Electric Power and Nippon Paint Group.']
    ],
    players: ['Meet the squad', 'The launch feature can introduce junior and senior players through approved photos and short stories about training and competition.'],
    events: ['04 / Plan your trip', 'Schedule & camps', 'Start with your travel window and whether you’re coming alone or as a team. Times and venues for international visitors will be confirmed before booking.'],
    schedule: [
      ['TBD', 'Regular club practice', 'Visitor-friendly days, practice times in Japan time, and venues will be listed here.'],
      ['By arrangement · TBD', 'Clinics and team visits', 'Coaches, session formats, group sizes, fees, and language support to be confirmed.'],
      ['Club camp example', 'December 28–30, 2026', 'A Little Kings camp at Goka Training Center. Future international camp dates and entry details are TBD.']
    ],
    results: ['05 / Results & learning', 'What match days tell us', 'Match records can show how often players compete and how often matches go the distance. Publish club-level summaries with the period, match count, and definitions so visitors know what they’re seeing.'],
    chart: ['Illustrative data only', 'Example: recorded matches by month', ['October', 'November', 'December'], 'Sample period: October–December · 165 fictional matches. Counts include completed and incomplete matches.'],
    privacy: 'Combine results across the club. Publish no names, persistent aliases, individual scores, or small groups that could identify a player.',
    trophies: ['Achievements', 'Verified results will appear here with the event, year, division, and exact finish. Feature team results and approved player and coach milestones.'],
    contact: ['06 / Get in touch', 'Start planning a visit.', 'Send a short note about your playing level, preferred dates, and what you’d like to work on. Team organizers can include the size and level of their squad.'],
    channels: [['International email', 'Address to confirm'], ['Little Kings International on Instagram', 'Handle to confirm']],
    contactNote: 'This is a demo. It does not send messages or save your entries.',
    form: {
      title: 'Try the enquiry draft', program: 'Training interest', date: 'Travel window (optional)', dateHint: 'e.g. April 2027',
      group: 'Number of players (optional)', groupHint: 'e.g. 6', generate: 'Preview message', copy: 'Copy draft', draft: 'Message draft',
      copied: 'Draft copied.', manual: 'Select and copy the draft manually.',
      message: (program, when, group) => [
        'Hello Little Kings International,', '', `I’d like to enquire about ${program}.`,
        when ? `Preferred dates: ${when}` : null, group ? `Number of players: ${group}` : null,
        'Playing level or recent competition: [add details]', 'What I’d like to work on: [add goals]',
        '', 'Could you share availability, fees, and any participation requirements?', 'Thank you!'
      ]
    },
    director: {
      title: 'Director review · What needs a decision?',
      intro: 'The prototype reflects the proposed visitor policy: any age, active competition in a local league or tournament, and junior accompaniment based on age.',
      items: [
        'Confirm the age criteria for when juniors need an accompanying adult.',
        'Choose which training offers to launch first and confirm staffing, fees, schedule, and language support.',
        'Approve the photos, public profiles, results, and the first club-level statistics.',
        'Confirm the international email, Instagram handle, and who will respond to enquiries.'
      ]
    },
    footer: 'Kanagawa, Japan · Concept for director review'
  },
  ja: {
    title: 'リトルキングス国際交流・代表者向けプレビュー',
    skip: '本文へ移動',
    preview: '代表者向けプレビュー',
    previewLink: '確認事項',
    navigation: 'メインナビゲーション',
    nav: ['練習', 'コーチ', '日程', '実績'],
    ask: 'お問い合わせ',
    location: '日本・神奈川の卓球クラブ',
    headline: ['リトルキングスで', '一緒に練習しよう。'],
    hero: '日本でのクラブ練習、マンツーマン指導、チームでの合同練習。目的に合った参加方法をご相談ください。',
    heroButtons: ['個人で参加する', 'チームで訪問する'],
    visualLabel: '01 / 練習の舞台',
    facts: [
      ['対象年齢', '年齢制限なし'],
      ['競技レベル', '地域のリーグ戦や大会に出場している選手'],
      ['ジュニアの参加', '年齢によって保護者などの同伴が必要な場合があります']
    ],
    offers: ['01 / 参加方法', '4つの練習プラン', '日本を訪れる競技選手や、クラブでの遠征を計画している指導者向けのプランです。'],
    programs: [
      ['クラブ練習に参加', 'リトルキングスの選手と一緒に練習します。普段の大会や練習の目標をお聞きし、合うグループをご相談します。', 'クラブ練習について相談'],
      ['マンツーマン指導', 'サーブ・レシーブ、先手の攻撃、フットワーク、試合での戦術など、取り組みたいテーマをご相談ください。', '個人レッスンについて相談'],
      ['チーム合同練習', 'チーム単位で練習を計画します。合同ドリルや練習試合に加え、指導者同士の意見交換も検討できます。', 'チーム訪問について相談'],
      ['練習合宿', '数日間の集中練習です。今後の日程や、個人・チームでの参加枠についてお問い合わせください。', '今後の合宿について相談']
    ],
    offerNote: '国際交流プログラムの担当コーチ、対応言語、時間、料金、空き状況は確認中です。',
    method: ['02 / 練習内容', '練習の流れ（例）', '練習メニューは一例です。参加選手のレベルや課題に合わせて調整します。'],
    steps: [
      ['ウォームアップ', 'フットワークと安定したラリーの練習。'],
      ['テーマを決めて反復', '例えば、サーブ、レシーブからの先手の攻撃。'],
      ['練習試合で試す', '戦術のテーマを決めて実戦で試します。'],
      ['次の練習につなげる', 'できたことと今後の課題を振り返ります。']
    ],
    coaches: ['03 / チーム紹介', 'コーチ紹介', '2026年12月のリトルキングス合宿の指導陣から紹介します。国際交流プログラムの担当は未定です。'],
    people: [
      ['三田村 宗明', 'Muneaki Mitamura', 'リトルキングス代表。1999年、2001年の世界卓球選手権に日本代表として出場。'],
      ['蛭田 龍', 'Ryu Hiruta', '女子ホープス日本代表コーチ。全日本カデットのダブルス優勝。スペイン、ドイツでのプレー経験があります。'],
      ['青木 優佳', 'Yuka Aoki', '女子ホープス日本代表コーチ。リトルキングス出身で、中国電力、日本ペイントグループでプレー。']
    ],
    players: ['選手紹介', '正式公開時は、掲載許可を得た写真や短いエピソードを通じて、ジュニアや一般の選手の練習・大会での取り組みを紹介します。'],
    events: ['04 / 訪問を計画', '練習日程・合宿', '希望時期と、個人・チームのどちらで参加するかをお知らせください。参加可能な日時と会場は、予約前に確認します。'],
    schedule: [
      ['未定', '通常のクラブ練習', '参加可能な曜日、練習時間（日本時間）、会場を掲載予定です。'],
      ['個別調整・未定', '個人レッスン・チーム訪問', '担当コーチ、練習形式、人数、料金、対応言語は確認中です。'],
      ['クラブ合宿の実例', '2026年12月28日〜30日', '五霞トレーニングセンターでのクラブ合宿。今後の国際合宿の日程や募集要項は未定です。']
    ],
    results: ['05 / 実績と練習分析', '練習試合から見えること', '試合記録から練習量や接戦の割合を確認できます。公開するクラブ集計には、対象期間、試合数、集計方法を明記します。'],
    chart: ['表示例・架空データ', '例：月別の記録試合数', ['10月', '11月', '12月'], '例：10〜12月、架空の165試合。完了・未完了の試合を含みます。'],
    privacy: 'クラブ全体で集計します。氏名、継続して使う仮名、個々のスコア、選手を特定できる少人数の集計は公開しません。',
    trophies: ['大会実績', '確認済みの大会名、年度、種目、成績を掲載予定です。チーム実績に加え、掲載許可を得た選手・コーチの実績を紹介します。'],
    contact: ['06 / お問い合わせ', '訪問のご相談はこちら', '競技レベル、希望日程、練習したい内容をお知らせください。チームの場合は、参加人数とチームのレベルもお知らせください。'],
    channels: [['国際交流窓口メール', 'アドレス確認中'], ['Instagram（国際交流用）', 'アカウント名確認中']],
    contactNote: '試作版です。メッセージの送信や入力内容の保存は行いません。',
    form: {
      title: '問い合わせ文を試す', program: '希望する練習', date: '希望時期（任意）', dateHint: '例：2027年4月',
      group: '参加人数（任意）', groupHint: '例：6', generate: '下書きを表示', copy: '下書きをコピー', draft: '問い合わせの下書き',
      copied: '下書きをコピーしました。', manual: '下書きを選択してコピーしてください。',
      message: (program, when, group) => [
        'リトルキングス国際交流ご担当者様', '', `「${program}」についてお伺いします。`,
        when ? `希望時期：${when}` : null, group ? `参加人数：${group}人` : null,
        '競技レベルや最近出場した大会：［記入してください］', '練習したい内容：［記入してください］',
        '', '参加可能な日程、料金、参加条件を教えていただけますか。', 'よろしくお願いいたします。'
      ]
    },
    director: {
      title: '代表者向け · 公開前の確認事項',
      intro: '対象は年齢を問わず、地域のリーグ戦や大会に出場している選手とし、ジュニアの同伴は年齢によって判断する想定です。',
      items: [
        'ジュニアの同伴が必要となる年齢の基準を決める。',
        '最初に公開するプランと、担当コーチ、料金、日程、対応言語を決める。',
        '掲載する写真、プロフィール、実績、クラブ全体の集計を確認する。',
        '国際交流用のメールアドレス、Instagramのアカウント名、問い合わせ担当者を確認する。'
      ]
    },
    footer: '日本・神奈川 · 代表者確認用のコンセプト'
  }
};

const programIds = ['practice', 'clinic', 'team', 'camp'];
const navIds = ['training', 'coaches', 'schedule', 'results'];
const stats = [42, 55, 68];
const site = document.querySelector('#site');

function intro([number, title, description]) {
  return `<div class="section-intro"><p class="eyebrow">${number}</p><h2>${title}</h2><p>${description}</p></div>`;
}

function brand() {
  return '<a class="brand" href="#top"><img src="crest.jpg" alt="" width="41" height="41"><span>Little Kings<small>International</small></span></a>';
}

function enquiryForm(forms, programs) {
  return `<div class="card">
    <h3>${forms.title}</h3>
    <form id="enquiry-form">
      <label>${forms.program}<select name="program">${programs.map(([name], index) => `<option value="${programIds[index]}">${name}</option>`).join('')}</select></label>
      <label>${forms.date}<input name="dates" maxlength="80" placeholder="${forms.dateHint}"></label>
      <label>${forms.group}<input name="group" type="number" min="1" max="999" placeholder="${forms.groupHint}"></label>
      <div class="form-actions"><button class="button" type="submit">${forms.generate}</button><button class="button button-secondary" id="copy-draft" type="button" hidden>${forms.copy}</button></div>
      <label id="draft-label" hidden>${forms.draft}<textarea id="draft-message" readonly></textarea></label>
      <p class="form-status" id="form-status" role="status"></p>
    </form>
  </div>`;
}

function render(language) {
  const text = content[language];
  const otherLanguage = language === 'en' ? 'ja' : 'en';
  document.documentElement.lang = language;
  document.title = text.title;
  site.innerHTML = `
    <a class="skip" href="#main">${text.skip}</a>
    <div class="preview" id="top"><div class="wrap"><b>${text.preview}</b><a href="#director">${text.previewLink} ↓</a></div></div>
    <header class="header"><div class="wrap">
      ${brand()}
      <nav class="nav" aria-label="${text.navigation}">${text.nav.map((label, index) => `<a href="#${navIds[index]}">${label}</a>`).join('')}</nav>
      <div class="header-actions"><a href="#contact">${text.ask} ↗</a><button id="language" class="language" type="button" lang="${otherLanguage}">${language === 'en' ? '日本語' : 'English'}</button></div>
    </div></header>
    <main id="main">
      <section class="hero"><div class="wrap hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">${text.location}</p>
          <h1>${text.headline[0]}<em>${text.headline[1]}</em></h1>
          <p>${text.hero}</p>
          <div class="buttons"><a class="button" href="#training">${text.heroButtons[0]} ↓</a><a class="button button-secondary" href="#contact" data-program="team">${text.heroButtons[1]} ↗</a></div>
        </div>
        <figure class="hero-visual"><img src="table.svg" width="840" height="690" alt=""><figcaption>${text.visualLabel}</figcaption></figure>
      </div></section>
      <div class="facts"><div class="wrap facts-grid">${text.facts.map(([label, value]) => `<div><b>${label}</b><span>${value}</span></div>`).join('')}</div></div>
      <section class="section" id="training"><div class="wrap">
        ${intro(text.offers)}
        <div class="program-grid">${text.programs.map(([name, description, action], index) => `<article class="card program"><span class="number" aria-hidden="true">0${index + 1}</span><h3>${name}</h3><p>${description}</p><a href="#contact" data-program="${programIds[index]}">${action} ↗</a></article>`).join('')}</div>
        <p class="note">${text.offerNote}</p>
      </div></section>
      <section class="section method"><div class="wrap split">
        ${intro(text.method)}
        <ol class="steps">${text.steps.map(([name, detail], index) => `<li><span class="number" aria-hidden="true">0${index + 1}</span><div><b>${name}</b><p>${detail}</p></div></li>`).join('')}</ol>
      </div></section>
      <section class="section" id="coaches"><div class="wrap">
        ${intro(text.coaches)}
        <div class="team-grid">${text.people.map(([name, secondName, bio]) => `<article class="card"><h3>${name}</h3><span class="name-ja" lang="${otherLanguage}">${secondName}</span><p>${bio}</p></article>`).join('')}</div>
        <div class="players"><h3>${text.players[0]}</h3><p>${text.players[1]}</p></div>
      </div></section>
      <section class="section" id="schedule"><div class="wrap">
        ${intro(text.events)}
        <div class="schedule-grid">${text.schedule.map(([state, name, detail]) => `<article class="card"><span class="badge">${state}</span><h3>${name}</h3><p>${detail}</p></article>`).join('')}</div>
      </div></section>
      <section class="section insights" id="results"><div class="wrap split">
        <div><p class="eyebrow">${text.results[0]}</p><h2>${text.results[1]}</h2><p class="intro">${text.results[2]}</p><p class="note">${text.privacy}</p></div>
        <div class="chart"><span class="badge">${text.chart[0]}</span><h3>${text.chart[1]}</h3><ul class="bars">${stats.map((count, index) => `<li><span>${text.chart[2][index]}</span><span class="bar" aria-hidden="true"><i style="width:${count}%"></i></span><b>${count}</b></li>`).join('')}</ul><p>${text.chart[3]}</p></div>
      </div><div class="wrap achievement"><div class="card"><h3>${text.trophies[0]}</h3><p>${text.trophies[1]}</p></div></div></section>
      <section class="section contact" id="contact"><div class="wrap split">
        <div>${intro(text.contact)}<dl class="channels">${text.channels.map(([name, state]) => `<div><dt>${name}</dt><dd>${state}</dd></div>`).join('')}</dl><p class="note">${text.contactNote}</p></div>
        ${enquiryForm(text.form, text.programs)}
      </div></section>
      <section class="director" id="director"><div class="wrap"><details><summary>${text.director.title}</summary><p>${text.director.intro}</p><ul>${text.director.items.map(item => `<li>${item}</li>`).join('')}</ul></details></div></section>
    </main>
    <footer class="footer"><div class="wrap">${brand()}<p>${text.footer}</p></div></footer>`;

  const form = document.querySelector('#enquiry-form');
  const draft = document.querySelector('#draft-message');
  const copy = document.querySelector('#copy-draft');
  const status = document.querySelector('#form-status');
  document.querySelector('#language').addEventListener('click', () => {
    const url = new URL(location.href);
    if (otherLanguage === 'ja') url.searchParams.set('lang', 'ja');
    else url.searchParams.delete('lang');
    location.href = url.href;
  });
  document.querySelectorAll('[data-program]').forEach(link => {
    link.addEventListener('click', () => {
      form.elements.program.value = link.dataset.program;
      clearDraft();
    });
  });
  document.querySelector('a[href="#director"]').addEventListener('click', () => {
    document.querySelector('#director details').open = true;
  });
  function clearDraft() {
    document.querySelector('#draft-label').hidden = true;
    copy.hidden = true;
    status.textContent = '';
  }
  form.addEventListener('input', clearDraft);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const program = text.programs[form.elements.program.selectedIndex][0];
    draft.value = text.form.message(program, form.elements.dates.value.trim(), form.elements.group.value).filter(line => line !== null).join('\n');
    document.querySelector('#draft-label').hidden = false;
    copy.hidden = false;
    draft.focus();
    draft.setSelectionRange(0, 0);
    draft.scrollTop = 0;
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      status.textContent = text.form.copied;
    } catch {
      draft.focus();
      draft.select();
      status.textContent = text.form.manual;
    }
  });
}

render(new URLSearchParams(location.search).get('lang') === 'ja' ? 'ja' : 'en');
