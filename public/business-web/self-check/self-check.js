(() => {
  'use strict';
  const UNKNOWN = 'UNKNOWN', NA = 'N_A';
  const numeric = (labels) => [...labels.map((label, value) => [label, value]), ['分からない／把握していない', UNKNOWN]];
  const Q = [
    {id:'Q01', text:'このセルフチェックに回答される方のお立場に最も近いものを教えてください。', options:[['経営者・役員','EXECUTIVE'],['管理職・部門責任者','MANAGER'],['IT・情報システム担当','IT'],['実際に対象業務を行っている方','OPERATOR'],['その他','OTHER']]},
    {id:'Q02', text:'これからの仕事で、特に実現したいことを選んでください。', hint:'特に重視したいものを3つまで選べます。', multi:3, options:[['同じ情報を何度も入力・転記しなくてよい','NO_DUPLICATE_ENTRY'],['必要な情報を探さず、すぐ確認できる','INSTANT_INFORMATION'],['集計作業をしなくても、状況や数字が分かる','REALTIME_VISIBILITY'],['担当者が変わっても、同じように仕事が進む','TRANSFERABLE_WORK'],['確認・承認・連絡などがスムーズに次へ進む','SMOOTH_WORKFLOW'],['人や案件が増えても、管理業務があまり増えない','SCALABLE_OPERATION'],['現場・管理者・経営者が必要な情報を共有できる','SHARED_INFORMATION'],['自社の仕事に合った仕組みで働ける','FIT_FOR_BUSINESS'],['まだ具体的には決まっていない',UNKNOWN]]},
    {id:'Q03', text:'今の業務をそのままシステム化するのではなく、仕事の流れそのものを整理することについてどう感じますか？', options:[['ぜひ整理・見直したい','OPEN'],['必要であれば見直したい','CONDITIONAL'],['できれば今の業務は変えたくない','PRESERVE'],['まだ分からない',UNKNOWN]]},
    {id:'Q04',text:'同じ情報を複数の場所へ入力・転記することがありますか？',options:numeric(['ほとんどない','一部の業務である','よくある','多くの業務で発生している'])},
    {id:'Q05',text:'必要な情報を確認するために、複数の管理表・ファイル・システム・メールなどを探すことがありますか？',options:numeric(['ほとんどない','ときどきある','よくある','日常的にある'])},
    {id:'Q06',text:'集計・報告・進捗確認のために、人がデータをまとめる作業がありますか？',options:numeric(['ほとんどない','一部ある','定期的にある','多くの業務で必要'])},
    {id:'Q07',text:'入力・確認・承認・連絡など、「人が次の人へつなぐ」ことで進んでいる業務がありますか？',options:numeric(['ほとんどない','一部ある','よくある','多くの業務がそうなっている'])},
    {id:'Q08',text:'「この仕事は○○さんに聞かないと分からない」という業務がありますか？',options:numeric(['ほとんどない','一部ある','よくある','特定の人がいないと進まない業務がある'])},
    {id:'Q09',text:'担当者が休んだり退職したりした場合でも、他の人が状況を把握して仕事を引き継げますか？',options:numeric(['問題なく引き継げる','少し確認すれば引き継げる','引き継ぎにかなり手間がかかる','特定の人でないと難しい'])},
    {id:'Q10',text:'管理者や経営者が状況を知りたいとき、必要な数字や進捗をすぐ確認できますか？',options:numeric(['すぐ確認できる','少し確認・集計すれば分かる','誰かに確認・集計してもらう必要がある','必要な情報を把握すること自体が難しい'])},
    {id:'Q11',text:'顧客・案件・社員などが増えた場合、管理や事務の作業量はどうなりますか？',options:[['ほとんど増えない',0],['少し増える',1],['かなり増える',2],['人を増やさないと対応が難しくなる',3],['分からない',UNKNOWN],['まだその状況を経験していない',NA]]},
    {id:'Q12',text:'現在の業務で利用しているものを選んでください。',hint:'複数選択できます。',multi:true,options:[['Excel','EXCEL'],['Googleスプレッドシート','GOOGLE_SHEETS'],['kintoneなどのローコード・ノーコードツール','LOW_CODE_NO_CODE'],['業務用SaaS','BUSINESS_SAAS'],['パッケージシステム','PACKAGE_SYSTEM'],['自社専用システム','CUSTOM_SYSTEM'],['メール・チャット','EMAIL_CHAT'],['紙','PAPER'],['その他','OTHER']]},
    {id:'Q13',text:'今使っている仕組みについて、「本当はこうしたいけれど、今のツールでは難しい」と感じることがありますか？',options:numeric(['ほとんどない','ときどきある','よくある','やりたいことを諦めていることがある'])},
    {id:'Q14',text:'今使っているツールに合わせるために、本来の仕事の進め方を変えていることがありますか？',options:numeric(['ほとんどない','一部ある','よくある','ツールに合わせることが前提になっている'])},
    {id:'Q15',text:'これまで回答したような課題について、最も近い状態を選んでください。',options:[['特定の作業・一部の業務だけで発生している','LOCAL'],['いくつかの業務で発生しているが、それぞれ個別の課題である','MULTIPLE_INDEPENDENT'],['前後の業務や情報がつながっており、一つの課題が他の業務にも影響している','CONNECTED'],['複数の部門・業務にまたがっている','MULTI_DEPARTMENT'],['会社全体の仕事の進め方に関係している','COMPANY_WIDE'],['分からない',UNKNOWN]]}
  ].map(q => ({...q, options:q.options.map(([label,value])=>({label,value}))}));
  const AXES={workflow:['Q04','Q06','Q07','Q14'],information:['Q04','Q05','Q09'],decision:['Q06','Q10'],dependency:['Q08','Q09'],scalability:['Q11'],toolConstraint:['Q13','Q14']};
  const AXIS_LABEL={workflow:'業務の流れ',information:'情報のまとまり方',decision:'判断・状況把握',dependency:'担当者への依存',scalability:'成長時の管理負荷',toolConstraint:'現在のツールによる制約'};
  const LEVEL={SMALL:'小さい',SOME:'一部あり',MODERATE:'やや大きい',LARGE:'大きい',UNKNOWN:'確認できない'};
  const FACT={Q04:['','同じ情報を複数の場所へ入力・転記する業務が一部あります。','同じ情報を複数の場所へ入力・転記することがよくあります。','多くの業務で、同じ情報の入力・転記が発生しています。'],Q05:['','必要な情報を探すために、複数の管理場所を確認することがあります。','必要な情報を確認するために、複数の管理場所を探すことがよくあります。','必要な情報を探すために、複数の管理場所を日常的に確認しています。'],Q06:['','集計・報告・進捗確認のため、人がデータをまとめる作業が一部あります。','集計・報告・進捗確認のため、人が定期的にデータをまとめています。','多くの業務で、人による集計・報告・進捗確認が必要です。'],Q07:['','人が次の人へつなぐことで進む業務が一部あります。','入力・確認・承認・連絡など、人による受渡しで進む業務がよくあります。','多くの業務が、人による確認・連絡・受渡しで進んでいます。'],Q08:['','特定の人に確認しないと分からない業務が一部あります。','特定の人に確認しないと分からない業務がよくあります。','特定の人がいないと進まない業務があります。'],Q09:['','担当者変更時には、少し確認すれば業務を引き継げます。','担当者変更時の引継ぎに、かなり手間がかかります。','担当者変更時、特定の人でなければ引継ぎが難しい状態です。'],Q10:['','必要な数字や進捗を把握するために、少し確認・集計が必要です。','必要な数字や進捗を把握するために、誰かによる確認・集計が必要です。','管理者や経営者が必要な情報を把握すること自体が難しい状態です。'],Q11:['','顧客・案件・社員などが増えると、管理や事務作業も少し増えます。','顧客・案件・社員などが増えると、管理や事務作業がかなり増えます。','顧客・案件・社員などが増える場合、人を増やさないと対応が難しい状態です。'],Q13:['','現在のツールでは実現しにくいと感じることが、ときどきあります。','現在のツールでは実現しにくいと感じることが、よくあります。','現在のツールの制約により、やりたいことを諦めていることがあります。'],Q14:['','現在のツールに合わせて、本来の仕事の進め方を変えている部分があります。','現在のツールに合わせて、仕事の進め方を変えていることがよくあります。','現在のツールに合わせることを前提に、仕事を進めています。']};
  const scopeFacts={LOCAL:'今回挙げられた課題は、特定の作業・一部の業務で発生しています。',MULTIPLE_INDEPENDENT:'いくつかの業務で課題がありますが、それぞれ個別に発生しています。',CONNECTED:'前後の業務や情報がつながっており、一つの課題が他の業務にも影響しています。',MULTI_DEPARTMENT:'課題が複数の部門・業務にまたがっています。',COMPANY_WIDE:'課題が会社全体の仕事の進め方に関係しています。'};
  const bottleneckText={B01:'情報を探し、転記することで業務をつないでいる可能性があります。',B02:'状況把握のための集計作業そのものが負荷になっている可能性があります。',B03:'情報・手順・引継ぎに必要な知識が、特定の担当者へ集中している可能性があります。',B04:'人による確認・連絡・受渡しが、前後または広い範囲の業務をつないでいる可能性があります。',B05:'事業量が増えると、管理・事務作業も増えやすい可能性があります。',B06:'本来の仕事の進め方より、現在のツールに合わせた運用になっている可能性があります。'};
  const heading={D:'大きなシステム変更をせずに改善できる可能性があります',A:'現在のツールを活かしながら改善できる可能性があります',AB:'現在の仕組みを活かす方法と、必要な部分だけをシステム化する方法の両方を検討できる可能性があります',B:'課題の大きい業務から部分的にシステム化することで改善できる可能性があります',BC:'部分的なシステム化と、業務設計からの見直しの両方を検討できる可能性があります',C:'業務設計から整理することで、より大きく改善できる可能性があります',TO_BE_CLARIFICATION:'まず、目指す業務の姿を整理することで、改善の方向が見えてくる可能性があります',SCOPE_CLARIFICATION:'改善余地は確認されています。改善する範囲を判断するために、もう少し確認したいことがあります'};
  const body={D:'今回の回答では、現在の業務と目指している状態との間に、大きな隔たりは比較的少ないことが確認できました。新しいシステムの導入や大きな作り直しを前提にせず、現在の運用や既存ツールの使い方を見直すことから始める方法が考えられます。',A:'今回の回答では、一部の業務に手作業や情報確認の負担が見られる一方、現在の仕組みそのものを大きく変える必要性は強く確認されませんでした。まずは既存ツールの設定や使い方、情報の持ち方、業務フローを整理することで改善できる可能性があります。',AB:'今回の回答では、既存ツールの使い方や業務フローを整理することで改善できそうな部分がある一方、現在のツールでは実現しにくいことも確認されました。そのため、すべてを作り直すのではなく、まず既存環境で改善できる範囲を整理し、それでも残る課題について部分的なシステム化を検討する方法が考えられます。',B:'今回の回答では、特定の業務に手作業や現在のツールによる制約が集中していることが確認されました。すべての仕組みを変更するのではなく、課題の大きい業務を整理し、必要な部分だけをWebシステム化する方法が選択肢になりそうです。',BC:'今回の回答では、特定の業務に手作業やツールの制約がある一方、その課題が前後の業務や情報ともつながっていることが確認されました。課題の大きい部分だけをシステム化する方法も考えられますが、その部分だけを変更すると、前後の業務に手作業や情報分断が残る可能性もあります。まず業務の流れと情報のつながりを整理したうえで、部分的なシステム化で十分なのか、より広い業務設計から見直すのかを検討する方法が考えられます。',C:'今回の回答では、現在のツールだけでなく、情報の流れ、業務の進め方、担当者への依存、事業拡大時の負荷など、複数の観点で改善余地が確認されました。個別のツールを追加・変更する前に、「誰が・いつ・どの情報を扱い、その情報を次の業務や判断にどうつなげるのか」を整理することで、よりシンプルな仕組みにできる可能性があります。そのうえで、既存ツールを残す部分、改善する部分、新しくシステム化する部分を決める方法が考えられます。',TO_BE_CLARIFICATION:'今回の回答からは、現在の業務にいくつか改善余地が確認されました。一方で、どのような仕事の状態を目指しているのか、または改善方法を考えるために必要な一部の情報については、今回の回答だけでは確認できませんでした。現在のツールを変更したり、新しいシステムを導入したりすることを先に決めず、「何を減らしたいのか」「何を見えるようにしたいのか」「人や事業が増えたときにどう働きたいのか」から整理する方法が考えられます。',SCOPE_CLARIFICATION:'改善余地は確認されています。改善する範囲を判断するために、もう少し確認したいことがあります。今回の回答では、手作業、情報の分散、担当者への依存など、複数の改善余地が確認されました。一方、それぞれの課題が個別に発生しているのか、前後の業務や複数部門をまたいでつながっているのかについては、今回の回答だけでは確認できませんでした。この点を整理すると、部分的な改善から始めるのか、業務全体から整理するのかを判断しやすくなります。'};
  function axis(ids,a){const eligible=ids.filter(id=>a[id]!==NA), known=eligible.filter(id=>typeof a[id]==='number'), avg=known.reduce((s,id)=>s+a[id],0)/(known.length||1);let level=known.length?avg<.75?'SMALL':avg<1.5?'SOME':avg<2.25?'MODERATE':'LARGE':'UNKNOWN';let r=known.length/(eligible.length||1),coverage=eligible.length===0||r<.5?'LOW':r<.75?'MEDIUM':'HIGH';return{level,coverage,knownCount:known.length,eligibleCount:eligible.length,average:known.length?avg:null};}
  function confirmedFacts(a, materialCurrentIssueKnown){
    const facts=Object.keys(FACT).filter(id=>typeof a[id]==='number'&&a[id]>=1).sort((x,y)=>a[y]-a[x]||x.localeCompare(y)).slice(0,4).map(id=>FACT[id][a[id]]).filter(text=>typeof text==='string'&&text.trim()&&text!=='undefined');
    if(materialCurrentIssueKnown&&scopeFacts[a.Q15])facts.push(scopeFacts[a.Q15]);
    return facts.slice(0,4);
  }
  function diagnose(a){const axes=Object.fromEntries(Object.entries(AXES).map(([k,v])=>[k,axis(v,a)])), nonTool=['workflow','information','decision','dependency','scalability'];const problem=k=>['SOME','MODERATE','LARGE'].includes(axes[k].level)&&axes[k].coverage!=='LOW',major=k=>['MODERATE','LARGE'].includes(axes[k].level)&&axes[k].coverage!=='LOW';const majorCount=Object.keys(axes).filter(major).length,nonToolMajor=nonTool.filter(major).length, current=Object.entries(a).some(([k,v])=>/^Q(0[4-9]|1[0-4])$/.test(k)&&typeof v==='number'&&v>=1),material=Object.entries(a).some(([k,v])=>/^Q(0[4-9]|1[0-4])$/.test(k)&&typeof v==='number'&&v>=2);const toBe=a.Q02||[], clarity=toBe.length===1&&toBe[0]===UNKNOWN?'UNKNOWN':'CLEAR', scope=a.Q15, structural=['CONNECTED','MULTI_DEPARTMENT','COMPANY_WIDE'].includes(scope), toolStrong=major('toolConstraint'),toolWeak=['SMALL','SOME'].includes(axes.toolConstraint.level)&&axes.toolConstraint.coverage!=='LOW';const ABase=current&&Object.keys(axes).some(problem)&&['LOCAL','MULTIPLE_INDEPENDENT'].includes(scope)&&!structural;const B=toolStrong&&material&&(['LOCAL','MULTIPLE_INDEPENDENT','CONNECTED'].includes(scope)||(scope===UNKNOWN&&axes.toolConstraint.coverage!=='LOW'&&nonTool.some(major)));const A=ABase&&(toolWeak||axes.toolConstraint.level===UNKNOWN||(B&&Object.entries(a).some(([k,v])=>/^Q(0[4-9]|1[01])$/.test(k)&&typeof v==='number'&&v>=1)));const C=majorCount>=3&&nonToolMajor>=2&&structural;const D=majorCount===0&&!toolStrong&&nonTool.filter(k=>axes[k].level===UNKNOWN||axes[k].coverage==='LOW').length<=2&&!material;let direction=null,status='DETERMINED',cap=null;if(clarity===UNKNOWN){if(B&&axes.toolConstraint.coverage!=='LOW'&&material){direction='B';cap='MEDIUM';}else status='TO_BE_CLARIFICATION';}else if(scope===UNKNOWN){if(majorCount>=3&&nonToolMajor>=2)status='SCOPE_CLARIFICATION';else if(B){direction='B';cap='MEDIUM';}else if(majorCount>=2)status='SCOPE_CLARIFICATION';else if(D)direction='D';else status='TO_BE_CLARIFICATION';}else if(A&&B&&C)direction='BC';else if(A&&B)direction='AB';else if(B&&C)direction='BC';else if(C)direction='C';else if(B)direction='B';else if(A)direction='A';else if(D)direction='D';else if(majorCount>=2)status='SCOPE_CLARIFICATION';else status='TO_BE_CLARIFICATION';const confidence=status!=='DETERMINED'?'LOW':cap||Object.entries(axes).filter(([k])=>direction==='B'?k==='toolConstraint'||major(k):major(k)).some(([,x])=>x.coverage==='MEDIUM')?'MEDIUM':'HIGH';const bs=[a.Q04>=2&&a.Q05>=2&&'B01',a.Q06>=2&&a.Q10>=2&&'B02',a.Q08>=2&&a.Q09>=2&&'B03',a.Q07>=2&&['CONNECTED','MULTI_DEPARTMENT','COMPANY_WIDE'].includes(scope)&&'B04',a.Q11>=2&&(a.Q04>=2||a.Q06>=2||a.Q07>=2)&&'B05',a.Q13>=2&&a.Q14>=2&&'B06'].filter(Boolean);const facts=Object.entries(FACT).filter(([id])=>typeof a[id]==='number'&&a[id]>=1).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0])).slice(0,4).map(([id,v])=>FACT[id][v]);if(scopeFacts[scope])facts.push(scopeFacts[scope]);const unknowns=Q.filter(q=>a[q.id]===UNKNOWN).map(q=>q.id==='Q10'?'管理者や経営者が、必要な数字や進捗をどのように確認しているかについては、今回の回答では確認できませんでした。':q.id==='Q15'?'今回確認された課題が、特定の業務だけで発生しているのか、前後の業務や他部門にも関係しているのかについては確認できませんでした。':`${q.text}については、今回の回答では確認できませんでした。`);return{answers:a,axes,toBe:{clarity,selected:toBe},bottlenecks:bs,direction,directionStatus:status,confidence,facts:facts.slice(0,4),unknowns,showItManagementKaizen:a.Q01==='EXECUTIVE'&&(clarity===UNKNOWN||status==='TO_BE_CLARIFICATION')&&['MULTI_DEPARTMENT','COMPANY_WIDE'].includes(scope)&&Object.keys(axes).filter(problem).length>=3&&nonToolMajor>=2};}
  function diagnose(a){
    const axes=Object.fromEntries(Object.entries(AXES).map(([k,v])=>[k,axis(v,a)]));
    const nonTool=['workflow','information','decision','dependency','scalability'];
    const problem=k=>['SOME','MODERATE','LARGE'].includes(axes[k].level)&&axes[k].coverage!=='LOW';
    const major=k=>['MODERATE','LARGE'].includes(axes[k].level)&&axes[k].coverage!=='LOW';
    const majorCount=Object.keys(axes).filter(major).length,nonToolMajor=nonTool.filter(major).length;
    const current=Object.entries(a).some(([k,v])=>/^Q(0[4-9]|1[0-4])$/.test(k)&&typeof v==='number'&&v>=1);
    const material=Object.entries(a).some(([k,v])=>/^Q(0[4-9]|1[0-4])$/.test(k)&&typeof v==='number'&&v>=2);
    const toBe=a.Q02||[],clarity=toBe.length===1&&toBe[0]===UNKNOWN?'UNKNOWN':'CLEAR',scope=a.Q15;
    const structural=['CONNECTED','MULTI_DEPARTMENT','COMPANY_WIDE'].includes(scope),toolStrong=major('toolConstraint'),toolWeak=['SMALL','SOME'].includes(axes.toolConstraint.level)&&axes.toolConstraint.coverage!=='LOW';
    const ABase=current&&Object.keys(axes).some(problem)&&['LOCAL','MULTIPLE_INDEPENDENT'].includes(scope)&&!structural;
    const B=toolStrong&&material&&(['LOCAL','MULTIPLE_INDEPENDENT','CONNECTED'].includes(scope)||(scope===UNKNOWN&&axes.toolConstraint.coverage!=='LOW'&&nonTool.some(major)));
    const A=ABase&&(toolWeak||axes.toolConstraint.level===UNKNOWN||(B&&Object.entries(a).some(([k,v])=>/^Q(0[4-9]|1[01])$/.test(k)&&typeof v==='number'&&v>=1)));
    const C=majorCount>=3&&nonToolMajor>=2&&structural;
    const D=majorCount===0&&!toolStrong&&nonTool.filter(k=>axes[k].level===UNKNOWN||axes[k].coverage==='LOW').length<=2&&!material;
    let direction=null,status='DETERMINED',cap=null;
    if(clarity===UNKNOWN){if(B&&axes.toolConstraint.coverage!=='LOW'&&material){direction='B';cap='MEDIUM';}else status='TO_BE_CLARIFICATION';}
    else if(scope===UNKNOWN){if(majorCount>=3&&nonToolMajor>=2)status='SCOPE_CLARIFICATION';else if(B){direction='B';cap='MEDIUM';}else if(majorCount>=2)status='SCOPE_CLARIFICATION';else if(D)direction='D';else status='TO_BE_CLARIFICATION';}
    else if(A&&B&&C)direction='BC';else if(A&&B)direction='AB';else if(B&&C)direction='BC';else if(C)direction='C';else if(B)direction='B';else if(A)direction='A';else if(D)direction='D';else if(majorCount>=2)status='SCOPE_CLARIFICATION';else status='TO_BE_CLARIFICATION';
    const confidence=status!=='DETERMINED'?'LOW':cap||Object.entries(axes).filter(([k])=>direction==='B'?k==='toolConstraint'||major(k):major(k)).some(([,x])=>x.coverage==='MEDIUM')?'MEDIUM':'HIGH';
    const bottlenecks=[a.Q04>=2&&a.Q05>=2&&'B01',a.Q06>=2&&a.Q10>=2&&'B02',a.Q08>=2&&a.Q09>=2&&'B03',a.Q07>=2&&['CONNECTED','MULTI_DEPARTMENT','COMPANY_WIDE'].includes(scope)&&'B04',a.Q11>=2&&(a.Q04>=2||a.Q06>=2||a.Q07>=2)&&'B05',a.Q13>=2&&a.Q14>=2&&'B06'].filter(Boolean).slice(0,3);
    const facts=confirmedFacts(a,material);
    const renderedConfirmedFactsValid=facts.every(text=>typeof text==='string'&&text.trim()!==''&&text!=='undefined');
    const unknowns=Q.filter(q=>a[q.id]===UNKNOWN).map(q=>q.id==='Q10'?'管理者や経営者が、必要な数字や進捗をどのように確認しているかについては、今回の回答では確認できませんでした。':q.id==='Q15'?'今回確認された課題が、特定の業務だけで発生しているのか、前後の業務や他部門にも関係しているのかについては確認できませんでした。':`${q.text}については、今回の回答では確認できませんでした。`);
    return{answers:a,axes,toBe:{clarity,selected:toBe},bottlenecks,direction,directionStatus:status,confidence,facts,renderedConfirmedFactsValid,unknowns,showItManagementKaizen:a.Q01==='EXECUTIVE'&&(clarity===UNKNOWN||status==='TO_BE_CLARIFICATION')&&['MULTI_DEPARTMENT','COMPANY_WIDE'].includes(scope)&&Object.keys(axes).filter(problem).length>=3&&nonToolMajor>=2};
  }
  let state={screen:'start',index:0,answers:{}};const app=document.getElementById('app'),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const guide = document.getElementById('diagnosis-guide');
  const shell = document.getElementById('diagnosis-shell');
  guide.querySelectorAll('[data-start-diagnosis]').forEach(button => {
    button.addEventListener('click', () => {
      state.screen='question';
      render();
      window.scrollTo(0, 0);
      app.focus({ preventScroll: true });
    });
  });
  function render(){if(state.screen==='start'){
    app.innerHTML='';
    shell.hidden=true;
    guide.hidden=false;
    return;
  }
  guide.hidden=true;
  shell.hidden=false;
  if(state.screen==='result'){result();return}const q=Q[state.index],value=state.answers[q.id],chosen=q.multi?(value||[]):[value];app.innerHTML=`<section class="panel question"><div class="progress-top"><span>質問 ${state.index+1} / 15</span><span>${state.index+1} / 15</span></div><div class="progress"><i style="width:${(state.index+1)/15*100}%"></i></div><p class="eyebrow">QUESTION ${String(state.index+1).padStart(2,'0')}</p><h1>${esc(q.text)}</h1>${q.hint?`<p class="hint">${esc(q.hint)}</p>`:''}${q.multi&&q.id==='Q02'?`<p class="count">${chosen.length} / 3 件選択中</p>`:''}<div class="options">${q.options.map(o=>`<button class="option ${chosen.includes(o.value)?'selected':''}" data-value="${esc(o.value)}">${esc(o.label)}</button>`).join('')}</div><div class="actions"><button class="btn secondary" id="back" ${state.index===0?'disabled':''}>戻る</button><button class="btn" id="next" ${!chosen.length?'disabled':''}>${state.index===14?'結果を見る':'次へ'}</button></div></section>`;app.querySelectorAll('.option').forEach(b=>b.onclick=()=>select(q,b.dataset.value));document.getElementById('back').onclick=()=>{state.index--;render()};document.getElementById('next').onclick=()=>{if(state.index===14)state.screen='result';else state.index++;render()};}
  function select(q,v){v=v.match(/^\d+$/)?Number(v):v;if(q.multi){let x=[...(state.answers[q.id]||[])];if(v===UNKNOWN)x=x.includes(UNKNOWN)?[]:[UNKNOWN];else{x=x.filter(y=>y!==UNKNOWN);x=x.includes(v)?x.filter(y=>y!==v):[...x,v];if(q.multi!==true&&x.length>q.multi)x=x.slice(0,q.multi)}state.answers[q.id]=x}else state.answers[q.id]=v;render()}
  function roleText(x){return{EXECUTIVE:'会社として目指す業務の姿を整理することで、改善の優先順位が見えてくる可能性があります。個別のツールやシステムを検討する前に、「事業が成長したときに、どのような働き方・情報の流れ・判断の仕組みを実現したいか」を整理することが、次の一歩になりそうです。',MANAGER:'担当部門だけでなく、前後の業務とのつながりも整理することで、改善の優先順位が見えてくる可能性があります。',IT:'経営や業務部門と、目指す業務の姿を共有することで、改善の方向が見えてくる可能性があります。システム側だけで改善方法を決めるのではなく、実際に業務を行う方や管理者・経営者と「今後どう働ける状態にしたいか」を整理することで、必要な仕組みが見えやすくなりそうです。',OPERATOR:'日々感じている課題を、目指したい業務の姿とあわせて整理することで、改善の方向が見えてくる可能性があります。現場で感じている手間や使いにくさを起点に、管理者やIT担当者などと「本来どう仕事が進むとよいか」を整理してみることも一つの方法です。'}[x]||'関係する方と目指す業務の姿を整理することで、改善の方向が見えてくる可能性があります。'}
  function gapMeter(level){
    if(level==='UNKNOWN')return '<div class="meter unknown"><i>―</i><span>今回は確認できませんでした</span></div>';
    const steps={SMALL:1,SOME:2,MODERATE:3,LARGE:4}[level],labels={SMALL:'改善余地は小さい',SOME:'改善余地がある',MODERATE:'改善余地がやや大きい',LARGE:'改善余地が大きい'};
    return `<div class="meter" aria-label="${labels[level]}"><i>${[1,2,3,4].map(n=>`<b class="${n<=steps?'on':''}"></b>`).join('')}</i><span>${labels[level]}</span></div>`;
  }
  function result(){
    const r=diagnose(state.answers),key=r.direction||r.directionStatus;
    const tobe=r.toBe.clarity==='UNKNOWN'
      ?'<p>今回の回答では、目指している仕事の状態はまだ具体的に決まっていません。</p>'
      :`<ul class="to-be">${r.toBe.selected.map(v=>`<li>${esc(Q[1].options.find(x=>x.value===v).label)}</li>`).join('')}</ul>`;
    const axisLabels={workflow:'仕事の流れ',information:'情報の持ち方',decision:'判断や確認',dependency:'人への依存',scalability:'業務拡大への対応',toolConstraint:'現在のツールによる制約'};
    const summary=key==='BC'
      ?'業務の一部だけを改善するのか、前後の仕事の流れも含めて見直すのかを検討できる状態です。'
      :heading[key];
    app.innerHTML=`<article class="panel result">
<p class="eyebrow">RESULT</p>
<h1>今回の回答から見えてきたこと</h1>
<p>${summary}</p>
<section><h2>今回確認できたこと</h2><ul class="facts">${r.facts.length?r.facts.map(x=>`<li>${esc(x)}</li>`).join(''):'<li>今回の回答では、優先してお伝えする確認事項はありません。</li>'}</ul></section>
<section><h2>あなたが目指している仕事の姿</h2>${tobe}</section>
<section class="improvement"><h2>現在の業務で見えている改善余地</h2><div class="gaps">${Object.entries(r.axes).map(([k,x])=>`<div class="gap"><b>${axisLabels[k]}</b>${gapMeter(x.level)}</div>`).join('')}</div></section>
${r.bottlenecks.length?`<section><h2>改善を進めるうえで注目したいこと</h2><ul class="bottlenecks">${r.bottlenecks.slice(0,3).map(x=>`<li>${bottleneckText[x]}</li>`).join('')}</ul></section>`:''}
${r.unknowns.length?`<section><h2>まだ確認できていないこと</h2><ul class="unknowns">${r.unknowns.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`:''}
<section><h2>考えられる改善の方向性</h2><p>${body[key]}</p><p>ここで示しているのは改善の方向性です。既存ツールの改善、自動化、AIによる業務支援、部分的な仕組み化、システム開発など、どの方法が適しているかは、実際の業務を確認したうえで検討します。</p></section>
${(r.directionStatus!=='DETERMINED'||r.toBe.clarity!=='CLEAR')?`<section><h2>回答者のお立場から</h2><p>${roleText(state.answers.Q01)}</p></section>`:''}
${r.showItManagementKaizen?`<section><h2>IT経営KAIZENという選択肢</h2><p>個別のツール検討の前に、目指す業務の姿と優先順位を整理する選択肢があります。</p><a class="btn secondary" href="https://www.atlib.jp/#link3">IT経営KAIZENについて見る</a></section>`:''}
<section class="consult"><h2>診断結果を引き継いで、無料相談する</h2><p>診断結果を引き継いで相談できるため、同じ回答内容を最初から入力し直す必要はありません。実際の業務を確認しながら、何を減らせるか、何を仕組みにできるか、どの方法が適しているかを整理します。</p><button class="btn" id="consult">診断結果を引き継いで、無料相談する</button><p class="phase-note">※診断結果は、このボタンから続けてお申し込みいただいた場合に引き継がれます。画面を閉じた場合や、後から別のページ・お問い合わせ窓口からお申し込みいただいた場合は、自動では引き継がれません。</p></section>
<p><button class="btn secondary" id="restart">最初からやり直す</button></p>
</article>`;
    document.getElementById('restart').onclick=()=>{state={screen:'start',index:0,answers:{}};render();window.scrollTo(0, 0);guide.querySelector('[data-start-diagnosis]').focus({ preventScroll: true })};
  }
  document.addEventListener('click',e=>{if(e.target?.id!=='consult')return;e.preventDefault();e.stopImmediatePropagation();consultationForm(diagnose(state.answers));},true);
  function consultationForm(r){const snapshot={diagnosisDefinition:'business_web_self_check',diagnosisVersion:'1.0',logicVersion:'1.0',originalAnswers:r.answers,targetState:{clarity:r.toBe.clarity,selected:r.toBe.selected},sixAxisGaps:r.axes,confirmedFacts:r.facts,unknownItems:r.unknowns,bottlenecks:r.bottlenecks,direction:r.direction,directionStatus:r.directionStatus,confidence:r.confidence,renderedImprovementDirection:body[r.direction||r.directionStatus]},key=crypto.randomUUID();app.innerHTML=`<section class="panel application-panel">
  <p class="eyebrow">FREE CONSULTATION</p>
  <h1 class="application-title">無料相談のお申し込み</h1>
  <p class="form-lead">15問のセルフチェック、お疲れさまでした。今回の回答・診断結果を引き継いでご相談いただけます。下記をご入力ください。</p>
  <div class="form-transfer"><span class="form-transfer-icon" aria-hidden="true">✓</span><div><strong>診断結果を引き継ぎます</strong><p>回答内容を入力し直す必要はありません。担当者が結果を確認してからご連絡します。</p></div></div>
  <form id="form" class="consult-form">
    <div class="form-grid">
      <div class="form-field"><label for="consult-company">会社名 <span class="required">必須</span></label><input id="consult-company" name="companyName" autocomplete="organization" maxlength="200" placeholder="例：株式会社〇〇" required></div>
      <div class="form-field"><label for="consult-name">お名前 <span class="required">必須</span></label><input id="consult-name" name="personName" autocomplete="name" maxlength="200" placeholder="例：山田 太郎" required></div>
      <div class="form-field"><label for="consult-email">メールアドレス <span class="required">必須</span></label><input id="consult-email" name="email" type="email" autocomplete="email" maxlength="320" placeholder="name@example.com" required></div>
      <div class="form-field"><label for="consult-phone">電話番号 <span class="optional">任意</span></label><input id="consult-phone" name="phone" type="tel" autocomplete="tel" maxlength="50" placeholder="例：03-1234-5678"></div>
      <div class="form-field full"><label for="consult-note">ご相談内容・事前に伝えておきたいこと <span class="optional">任意</span></label><textarea id="consult-note" name="consultationNote" maxlength="2000" rows="4" placeholder="現在お困りのことや、ご相談したい内容などをご記入ください。"></textarea></div>
    </div>
    <fieldset class="form-consent"><legend>個人情報と診断結果のお取り扱い</legend>
      <label class="consent-option"><input name="privacyConsent" type="checkbox" required><span><a href="https://www.atlib.jp/privacy-policy/" target="_blank" rel="noopener noreferrer">プライバシーポリシー</a>を確認し、同意する <em>必須</em></span></label>
      <label class="consent-option"><input name="diagnosisTransferConsent" type="checkbox" required><span>セルフチェックの回答・診断結果を、相談申込とあわせてatLIBへ送信することに同意する <em>必須</em></span></label>
      <p class="consent-note">申込情報と診断結果は、ご相談への対応のためにatLIBへ送信されます。</p>
    </fieldset>
    <p id="error" class="form-error" role="alert" hidden></p>
    <div class="form-submit"><button class="btn" type="submit">無料相談を申し込む</button><p>送信後に受付番号と日程調整のご案内を表示します。</p></div>
  </form>
</section>`;document.getElementById('form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),btn=e.target.querySelector('button'),error=document.getElementById('error'),v=k=>String(f.get(k)||'').trim();btn.disabled=true;btn.textContent='送信中...';try{const u=new URLSearchParams(location.search),res=await fetch('https://sales.atlib.jp/api/business-web-consultation-leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({companyName:v('companyName'),personName:v('personName'),email:v('email'),phone:v('phone')||undefined,consultationNote:v('consultationNote')||undefined,privacyConsent:f.get('privacyConsent')==='on',diagnosisTransferConsent:f.get('diagnosisTransferConsent')==='on',consentWordingVersion:'business_web_consultation_consent_v1',idempotencyKey:key,snapshot,utmSource:u.get('utm_source')||undefined,utmMedium:u.get('utm_medium')||undefined,utmCampaign:u.get('utm_campaign')||undefined,utmContent:u.get('utm_content')||undefined,utmTerm:u.get('utm_term')||undefined,landingUrl:location.href,referrer:document.referrer||undefined,ctaSource:'self_check_result'})});if(!res.ok)throw Error();const out=await res.json();app.innerHTML=`<section class="panel start"><h1>お申し込みを受け付けました</h1><p>セルフチェック結果を確認したうえで、担当者よりご連絡します。</p><p>受付番号: ${esc(out.leadId)}</p></section>`}catch{error.hidden=false;error.textContent='送信に失敗しました。時間をおいて再度お試しください。';btn.disabled=false;btn.textContent='無料相談を申し込む'}}}
  const timeRexUrl='https://timerex.net/s/yoshihisa.hagisaka_e611/890ac389';
  function buildTimeRexUrl(baseUrl,leadId){const url=new URL(baseUrl);url.searchParams.set('lead_id',leadId);return url.toString()}
  new MutationObserver(()=>{const receipt=[...app.querySelectorAll('p')].find(x=>x.textContent.startsWith('受付番号:'));if(receipt&&!app.querySelector('#timerex-link')){const id=receipt.textContent.replace('受付番号:','').trim(),lead=document.createElement('p');lead.innerHTML=`お申し込みを受け付けました。続けて無料相談の日程をお選びください。<br><a id="timerex-link" class="btn" href="${buildTimeRexUrl(timeRexUrl,id)}" target="_blank" rel="noopener">相談日時を選ぶ</a>`;receipt.after(lead);}}).observe(app,{childList:true,subtree:true});
  window.businessSelfCheck={diagnose,questions:Q,buildTimeRexUrl};render();
})();
