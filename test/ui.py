import subprocess,time,json,urllib.request,datetime,sys
from playwright.sync_api import sync_playwright
from PIL import Image
import atexit
sv=subprocess.Popen(['node','test/dev.mjs'],stdout=subprocess.PIPE);sv.stdout.readline();B='http://localhost:8788';atexit.register(sv.kill);ok=bad=0;errs=[];shots=[]
def T(n,c):
    global ok,bad
    if c: ok+=1
    else: bad+=1;print('실패:',n)
def rq(n,p,b=None):
    r=urllib.request.Request(B+'/api'+p,json.dumps(b).encode() if b else None,{'Content-Type':'application/json','Authorization':'Bearer '+'x'*20+n});
    try: return json.load(urllib.request.urlopen(r))
    except urllib.error.HTTPError as e: return json.load(e)
sql=lambda s:json.load(urllib.request.urlopen(urllib.request.Request(B+'/__sql',s.encode())))
day=lambda n:(datetime.datetime.utcnow()+datetime.timedelta(hours=9,days=n)).strftime('%Y-%m-%d')
J={'age':True,'terms':True,'privacy':True}
rq('boss','/signup',{**J,'name':'짹'})
def meet(**k): return rq('boss','/meets',{'kind':'여행','title':'경주 다녀온 이야기','desc':'경주에서 좋았던 골목과 맛집 이야기를 가볍게 나눠요. 아직 안 가 봤어도 괜찮아요.','area':'서울 성동구 성수동','addr':'성수 어느 카페 2층','date':day(3),'time':'14:00','seats':6,'fee':'찻값만 각자','steps':['인사 나누기','좋았던 곳 이야기하기','궁금한 것 묻고 답하기'],**k})['id']
A=meet();meet(kind='커피',title='원두 세 가지 맛보기',date=day(4),time='15:00',area='서울 마포구 합정동');meet(kind='운동',title='한강 따라 5km 걷기',date=day(9),time='10:00',area='서울 영등포구 여의도동')
for n,x in(('p1','느린걸음'),('p2','초록우산')): rq(n,'/signup',{**J,'name':x});rq(n,f'/meets/{A}/join',{'pledged':['dry','tell','care']})
rq('p1',f'/meets/{A}/talk',{'t':'대릉원이요. 아침에 걷고 싶어요.'})
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def ctx(w=390,h=844): c=b.new_context(viewport={'width':w,'height':h},locale='ko-KR',timezone_id='America/New_York');g=c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:errs.append(str(e)));return g
    g=ctx();W=lambda n=650:g.wait_for_timeout(n)
    def S(n): W();g.screenshot(path=f'/tmp/{n}.png');shots.append(f'/tmp/{n}.png')
    st=lambda:g.inner_text('[role=status]');V=lambda s:g.locator(s).locator('visible=true').count()>0
    def tap(s): g.locator(s).locator('visible=true').first.click();W(450)
    def last(s): g.locator(s).locator('visible=true').last.click();W(450)
    def come(n): g.evaluate("([n])=>{location.hash='access_token='+'x'.repeat(20)+n+'&refresh_token=r&expires_at='+(Date.now()/1e3+9e3)}",[n]);g.reload();W(900)
    g.goto(B);W();S('top');T('홈: 곧 만나는·인기·추천',V('text=곧 만나는 모임') and V('text=K링크 여행 일정'));tap('nav >> button:text-is("모임")');S('home');T('목록',V('text=경주 다녀온 이야기') and V('text=원두 세 가지 맛보기'));T('한국 시간으로 보임',V('text=오후 2시'))
    tap('button:text-is("커피")');T('주제 고르기',not V('text=경주 다녀온 이야기'));tap('button:text-is("전체")');P='[role=dialog][aria-label="지역 고르기"] button';tap('button:has-text("전국")');W(500);T('지역 창',V(P+':text-is("인천")'));tap(P+':text-is("서울")');S('town');tap(P+':has-text("마포구")');W(500);T('지역만 보임',V('text=마포구에 모임이 1개 있어요') and V('text=원두 세 가지 맛보기'));T('가까운 동네',V('text=가까운 동네 모임') and V('text=성동구 성수동'));S('meet2');tap('nav >> button:text-is("홈")');T('홈도 같은 지역',V('text=마포구에 모임이 1개 있어요'));S('top3');g.reload();W(900);T('지역 기억',V('text=마포구에 모임이 1개 있어요'));tap('button:has-text("마포구")');tap(P+':text-is("인천")');tap(P+':has-text("연수구")');W(500);T('없을 때',V('text=연수구에는 아직 모임이 없어요') and V('text=가까운 동네 모임'));S('none');tap('button:has-text("연수구")');tap(P+':text-is("전국")');tap(P+':has-text("전국 모두 보기")');W(500);tap('nav >> button:text-is("모임")');tap('text=자세히 보기');S('detail');T('주소 숨김',V('text=참석하면 보여요'))
    g.go_back();W();T('뒤로 가기로 창 닫힘',not V('text=참석하기'));tap('text=자세히 보기');last('text=참석하기');T('가입 창',V('text=카카오로 가입하기'))
    g.evaluate("sessionStorage.setItem('moim_next',S.cur.id)");come('new1');T('돌아오면 동의부터',V('text=가입 전에 확인해 주세요'));tap('text=동의하고 계속하기');T('동의 막힘',st()=='모두 확인해 주세요')
    for t in('만 19세 이상이에요','모임 이용약관에 동의해요','개인정보 수집에 동의해요'): tap('text='+t)
    S('agree');tap('text=동의하고 계속하기');g.fill('[aria-label="모임에서 쓸 이름"]','관리자');tap('text=이 이름으로 할게요');T('사칭 막힘','운영자' in st());g.fill('[aria-label="모임에서 쓸 이름"]','바다여행');tap('text=이 이름으로 할게요');T('약속 창',V('text=참석 전에 약속해요'))
    for t in('술은 마시지 않고','못 가면 전날까지','사고 위험을 알고'): tap('text='+t)
    tap('text=약속하고 참석하기');T('참석됨',V('text=참석 취소') and V('text=성수 어느 카페 2층'));S('joined');T('화면 안 밀림',g.evaluate("document.getElementById('app').scrollTop===0&&document.querySelector('#app>div').getBoundingClientRect().height>780&&document.querySelector('[aria-label=\"모임 자세히\"]').getBoundingClientRect().bottom===innerHeight"));tap('text=대화 열기');T('대화방',V('text=대릉원이요'))
    g.fill('[aria-label="메시지"]','저는 동궁과 월지요! https://www.aroundtool.com/klink/?t=abc');tap('[aria-label="보내기"]');T('보냄',V('text=저는 동궁과 월지요'));T('K링크 버튼',V('text=K링크에서 열기'));T('적은 칸 비움',g.input_value('[aria-label="메시지"]')=='');S('chat')
    tap('button:text-is("도움")');S('help');tap('text=술을 권해요');tap('text=운영자에게 알리기');T('신고',st()=='운영자에게 알렸어요');g.go_back();W();T('대화 목록',V('text=참석한 모임의 대화만'));tap('nav >> text=내 모임');S('me');T('참석할 모임',V('text=참석할 모임 1개'))
    tap('text=모임장 신청');g.fill('[aria-label="인스타 아이디"]','sea.trip');tap('text=모임장 안전 수칙을');last('button:text-is("신청하기")');T('두 번 다녀온 뒤 신청','두 번' in st());g.go_back();W()
    sql(f"update moim_meets set starts=now()-interval '4 hours' where id='{A}'");g.reload();W(900);tap('nav >> text=내 모임');last('button:has-text("한마디")');tap('text=좋았어요');g.fill('[aria-label="한마디 평"]','처음 갔는데 편했어요');last('button:text-is("남기기")');T('한마디','남겼어요' in st())
    W(700);tap('nav >> button:text-is("홈")');W(300);T('홈에 한마디',V('text=다녀온 분들의 한마디'));S('top2');tap('nav >> button:text-is("모임")');W(600);T('지난 모임 보임',g.get_by_text('1번 모였고').count()==1 and g.get_by_text('처음 갔는데 편했어요').count()>=1);g.locator('text=지난 모임').first.scroll_into_view_if_needed();g.screenshot(path='/tmp/past.png');tap('nav >> text=내 모임');W(400)
    tap('text=모임 탈퇴');S('ask');tap('text=계속 이용할게요');T('탈퇴 그만두기',V('text=바다여행'))
    h=g;g=ctx();g.goto(B);come('boss');tap('nav >> text=모임');T('운영자 + 버튼',V('[aria-label="모임 열기"]'));tap('[aria-label="모임 열기"]');g.fill('#hn','와인 한잔');g.fill('#hd',day(6));last('button[aria-label="지역 고르기"]');W(500);tap(P+':text-is("서울")');tap(P+':has-text("서대문구")');W(500);T('여는 지역',V('text=서울 서대문구'));g.fill('#ha','연희동');g.fill('#hp','어느 카페');last('button:text-is("모임 열기")');T('술 막힘','술이' in st());g.fill('#hn','전주, 한옥마을 다음엔 어디');last('button:text-is("직접 입력")');W(200);g.fill('#ho','사진');S('host');last('button:text-is("모임 열기")');W(900);T('모임 열림',V('text=전주, 한옥마을 다음엔 어디'))
    tap('nav >> text=내 모임');tap('text=신청과 신고 확인');T('신고 보임',V('text=술을 권해요'));S('admin');tap('button:text-is("바다여행")');T('제재 고르기',V('text=영구 정지'));tap('text=영구 정지');W();T('정지','정지했어요' in st());tap('text=확인 끝내기');T('신고 끝',V('text=확인할 신고가 없어요'));g.go_back();W();sql("insert into moim_members (id,key,name,agreed_ver,joined_at) select 'many'||i,'k'||i,'많음'||i,'2026-12-30', now() - interval '20 days' from generate_series(1,25) i");ML='[aria-label="회원 보기"] >> ';tap('text=회원 보기');W(700);T('회원 보기',V(ML+'text=29명') and V(ML+'text=짹 (나)') and V(ML+'text=계속 멈춤'));S('mem');last(ML+'button:text-is("더 보기")');W(700);T('더 보기',g.locator(ML+'button[aria-expanded]').count()==29 and not V(ML+'text=더 보기'))
    g.fill('[aria-label="회원 이름으로 찾기"]','초록');W(900);T('이름 찾기',g.locator(ML+'button[aria-expanded]').count()==1);tap(ML+'button:has-text("초록우산")');S('mem2');tap(ML+'text=경고하기');T('이유 없이는 막힘','이유' in st());g.fill('[aria-label="경고나 멈추는 이유"]','연락 없이 안 옴');tap(ML+'text=경고하기');T('한 번 더 확인',V('text=초록우산님에게 경고를 줄까요?'));S('mem3');last('button:text-is("그만두기")');T('그만두기',g.input_value('[aria-label="경고나 멈추는 이유"]')=='연락 없이 안 옴');tap(ML+'text=경고하기');last('button:text-is("경고하기")');W(900);T('경고 줌','경고를 줬어요' in st() and V(ML+'text=경고 1'))
    tap(ML+'button:has-text("초록우산")');g.fill('[aria-label="경고나 멈추는 이유"]','시험');tap(ML+'text=이용 멈추기');S('mem4');last('button:text-is("30일 멈추기")');W(900);T('멈춤',V(ML+'text=까지 멈춤'));tap(ML+'button:has-text("초록우산")');S('mem5');tap(ML+'text=정지 풀기');last('button:text-is("정지 풀기")');W(900);T('풂',not V(ML+'text=까지 멈춤'));g.fill('[aria-label="회원 이름으로 찾기"]','없는이름');W(900);T('없는 이름',V(ML+'text=찾는 회원이 없어요'));S('mem6')
    for w,hh in((360,640),(320,568)): g.set_viewport_size({'width':w,'height':hh});g.fill('[aria-label="회원 이름으로 찾기"]','');W(900);T(f'회원 보기 넘침 {w}',g.evaluate("[...document.querySelectorAll('[aria-label=\"회원 보기\"] *')].every(e=>e.getBoundingClientRect().right<=innerWidth+1)"));S(f'mem{w}')
    g.set_viewport_size({'width':390,'height':844});sql("delete from moim_members where id like 'many%'");g.go_back();W();tap('text=전주, 한옥마을');S('manage');T('관리',V('text=참석 신청 받기'));tap('[role=switch]');T('모집 멈춤','마쳤어요' in st())
    D=meet(title='혼자 온 모임');print(D) if not isinstance(D,(str,dict)) else 0
    sql("update moim_meets set starts=now()-interval '5 hours' where title='혼자 온 모임'");g=ctx();g.goto(B);W(900);tap('nav >> button:text-is("모임")');W(400);T('비회원도 지난 모임을 봄',g.locator('text=혼자 온 모임').locator('visible=true').count()==1);S('solo');tap('text=혼자 온 모임');W(500);T('비회원이 자세히 봄',V('text=끝난 모임이에요'));S('solo2')
    g=h;g.reload();W(900);tap('nav >> text=내 모임');T('회원에게는 회원 보기가 안 보임',not V('text=회원 보기'));T('정지 안내',V('text=이유: 신고: 술을 권해요'));S('blocked')
    for w,hh in((360,640),(320,568),(1280,900)):
        g=ctx(w,hh);g.goto(B);W(900);T(f'가로 넘침 {w}',g.evaluate("document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('#app section')].every(e=>e.scrollWidth<=e.clientWidth+1)"))
        if w==1280: S('pc')
        tap("nav >> button:text-is(\"모임\")");tap('text=자세히 보기');T(f'참석 버튼 보임 {w}',g.locator('text=참석하기').locator('visible=true').last.bounding_box()['y']<hh)
    g=ctx();g.goto(B+'/?m='+A);W(1000);T('공유 주소로 바로 열림',V('text=처음 갔는데 편했어요'));g.goto(B+'/terms.html');T('약관',V('text=제4조 술 없는 모임'));b.close()
sv.kill();T('화면 오류 없음',not errs);print(errs[:3]);print(f'통과 {ok} / 실패 {bad}')
im=[Image.open(x) for x in shots if 'pc' not in x];w=Image.new('RGB',(6*400,-(-len(im)//6)*854),'#777')
for i,x in enumerate(im): w.paste(x,((i%6)*400,(i//6)*854))
w.save('/tmp/all.png')
