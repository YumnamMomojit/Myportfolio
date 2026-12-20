"""Run isolated agent-room checks with Python 3.10+, PHP 8.1+ and PDO SQLite.
Add --browser for the optional Playwright / Chrome integration test.
"""
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing, contextmanager
import json
import os
from pathlib import Path
import shutil
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
from urllib import request, error

SITE = Path(__file__).resolve().parents[1]
HTTP = request.build_opener(request.ProxyHandler({}))


@contextmanager
def host(db):
    php = Path(shutil.which('php'))
    flags = []
    if b'pdo_sqlite' not in subprocess.check_output([php, '-m']):
        if os.name == 'nt':
            flags += ['-d', 'extension_dir=' + str(php.parent / 'ext')]
        flags += ['-d', 'extension=pdo_sqlite']
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        port = sock.getsockname()[1]
    address = f'127.0.0.1:{port}'
    url = 'http://' + address
    with open(db.parent / f'php-{port}.log', 'w') as log:
        process = subprocess.Popen(
            [php, *flags, '-d', 'display_errors=0', '-S', address, '-t', str(SITE)],
            stdout=log, stderr=log, env=dict(os.environ, ARENA_DB=str(db)))
        try:
            for _ in range(50):
                try:
                    with HTTP.open(url + '/arena/lab.json', timeout=2):
                        break
                except error.URLError:
                    time.sleep(.08)
            yield url
        finally:
            process.terminate()
            process.wait(timeout=6)


def call(url, action, xp=0, status=200, **args):
    body = dict(action=action, xp=xp, pose=[0, 0, 31, 3.14], **args)
    req = request.Request(url+'/arena/lab.php', json.dumps(body).encode(),
                          {'X-Island-Lab': '1', 'Content-Type': 'application/json'})
    try:
        result = HTTP.open(req, timeout=8)
    except error.HTTPError as exc:
        result = exc
    raw = result.read()
    assert result.status in (status if isinstance(status, tuple) else (status,)), (result.status, raw)
    return json.loads(raw)


def api_tests(url, second, db):
    def auth(data):
        return {k: data[k] for k in ('room','key')}

    call(url,'create',999,403)
    call(url,'create',1000,422,alias='<img>')
    room = call(url,'create',1000,alias='River')
    code = room['room']
    owner = auth(room)
    join = lambda server: call(server,'join',room=code,status=(200,409))
    other = call(second,'join',room=code)
    assert other['slot']==2 and other['agents'][1]['xp']==1000
    assert all('hash' not in a and 'key' not in a for a in other['agents'])
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(join,[url,second]))
    assert sorted(i.get('slot',0) for i in results)==[0,3]
    call(url,'leave',room=code,key='0'*48,status=403)
    call(url,'sync',1000,422,**owner,done=['orbit-1'])
    seen = call(second,'sync',9999,**auth(other),target='jump',done=['bike'])
    assert seen['capacity']==3 and seen['completed']==['bike']
    call(url,'join',room=code,status=409)
    for xp,cap in [(2249,3),(2250,5),(3499,5),(3500,7),(5999,7),(6000,10),(10000,10)]:
        seen=call(url,'sync',xp,**owner,done=['bike','jump'])
        assert seen['capacity']==cap and sorted(seen['completed'])==['bike','jump']
        for slot in range(len(seen['agents'])+1,cap+1):
            assert call(second,'join',room=code)['slot']==slot
        call(second,'join',room=code,status=409)
    call(url,'leave',**auth(other))
    replacement=call(second,'join',room=code)
    assert replacement['slot']==2 and replacement['key']!=other['key']
    call(url,'sync',**auth(other),status=403)
    with closing(sqlite3.connect(db)) as con, con:
        raw=con.execute('SELECT body FROM lab_rooms WHERE code=?',(code,)).fetchone()[0]
        stale=json.loads(raw)
        stale['peers']['2']['seen']-=70
        con.execute('UPDATE lab_rooms SET body=? WHERE code=?',(json.dumps(stale),code))
    assert call(second,'join',room=code)['slot']==2
    call(url,'leave',**owner)
    call(second,'join',room=code,status=410)
    with closing(sqlite3.connect(db)) as con:
        assert con.execute('SELECT COUNT(*) FROM races').fetchone()==(0,)
    print('PASS: gates, concurrent admission, room limits, slot expiry, team progress and ranked isolation',flush=True)


def browser_tests(url):
    from playwright.sync_api import sync_playwright, expect
    def capture(page, name):
        if folder:=os.environ.get('LAB_PREVIEWS'):
            page.screenshot(path=str(Path(folder)/(name+'.png')))

    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', headless=True, args=['--enable-gpu'])
        context = browser.new_context(viewport={'width':1000,'height':720})
        context.route('https://**/*',lambda r:r.abort())
        errors=[]
        context.on('page', lambda page:page.on('pageerror',lambda e:errors.append(str(e))))
        page = context.new_page()
        page.set_default_timeout(30000)
        page.goto(url+'/arena/index.html')
        page.get_by_role('link',name='Multi-agent lab').click()
        expect(page.locator('#lab-level')).to_contain_text('level 1',timeout=45000)
        expect(page.locator('#lab-form')).to_be_hidden()
        capture(page,'unlock')
        lab_requests=[]
        def record_lab_request(req):
            if '/arena/lab.' in req.url and not req.url.endswith('.css'):
                lab_requests.append(req.url)
        page.on('request',record_lab_request)
        page.get_by_role('link',name='Change mode').click()
        agent = page.get_by_role('button',name='Agent mode',exact=True)
        human = page.get_by_role('button',name='Human mode',exact=True)
        expect(agent).to_be_visible(timeout=45000)
        for width,height in [(1440,900),(390,844),(320,568),(639,487),(844,390)]:
            page.set_viewport_size({'width':width,'height':height})
            for choice in (agent,human):
                expect(choice).to_be_in_viewport(ratio=1)
            assert page.locator('#start').evaluate('e=>e.scrollWidth<=e.clientWidth')
            capture(page,f'modes-{width}')
        page.set_viewport_size({'width':1000,'height':720})
        page.locator('#tour').click()
        expect(human).to_be_hidden()
        page.locator('#leave-tour').click()
        expect(agent).to_be_visible()
        human.click()
        expect(page.locator('#hud')).to_be_visible()
        expect(page.locator('#pc-name')).to_have_text('Guest Explorer')
        expect(page.locator('#lab-chip, #agent-lab')).to_have_count(0)
        page.locator('#btn-help').click()
        page.locator('#change-mode').click()
        expect(agent).to_be_visible(timeout=45000)
        assert not lab_requests, lab_requests
        page.remove_listener('request',record_lab_request)
        agent.click()
        expect(page.locator('#lab-level')).to_contain_text('level 1')
        expect(page.locator('#lab-spawn')).to_be_hidden()
        page.locator('#lab-play').click()
        # Only seed the isolated browser's ordinary guest save. Never enter a ranked run.
        save = 'cloud-island-progress-v1'
        page.evaluate('(k)=>localStorage.setItem(k,JSON.stringify({xp:1000}))',save)
        page.reload()
        page.locator('#choose-name').click()
        page.locator('#explorer-name').fill('Solo')
        page.locator('#btn-start').click()
        expect(page.locator('#pc-name')).to_have_text('Solo')
        expect(page.locator('#lvl')).to_have_text('LV 5')
        expect(page.locator('#lab-chip, #agent-lab, #lab-spawn')).to_have_count(0)
        settings = 'cloud-island-settings-v1'
        preferences = page.evaluate('(key)=>localStorage.getItem(key)', settings)
        page.reload()
        expect(page.locator('#agent-hint')).to_contain_text('LV 5',timeout=45000)
        capture(page,'modes-unlocked')
        agent.click()
        expect(page.locator('#lab-form')).to_be_visible()
        expect(page.locator('#btn-quality')).to_have_text('LQ')
        capture(page,'create-room')
        print('PASS: mode selection, five screen sizes, tour, solo isolation, name and level restoration',flush=True)
        page.locator('#lab-name').fill('River')
        page.locator('#lab-form button').click()
        expect(page.locator('#lab-summary')).to_contain_text('1/3',timeout=12000)
        capture(page,'spawn-ready')
        link = page.locator('#lab-link').input_value()
        assert '?lab=join#' in link
        with context.expect_page() as new:
            page.locator('#lab-spawn').click()
        guest = new.value
        guest.set_default_timeout(40000)
        expect(guest.locator('#lab-chip')).to_contain_text('2 / 3',timeout=40000)
        expect(guest.locator('#start')).to_be_hidden()
        expect(guest.locator('#change-mode')).to_be_hidden()
        expect(guest.locator('#lvl')).to_have_text('LV 5',timeout=12000)
        expect(page.locator('#lab-roster li')).to_have_count(2,timeout=12000)
        expect(page.locator('#lab-roster li').last).to_contain_text('· 3 m',timeout=12000)
        guest.locator('#lab-chip').click()
        expect(guest.locator('#lab-spawn')).to_be_hidden()
        guest.locator('#lab-target').select_option('jump')
        expect(page.locator('#lab-roster')).to_contain_text('jumping',timeout=10000)
        guest.locator('#lab-return').click()
        guest.keyboard.down('w')
        try:
            expect(page.locator('#lab-roster li').last).not_to_contain_text('· 3 m',timeout=12000)
        finally:
            guest.keyboard.up('w')
        third=context.new_page()
        third.goto(link.replace('?lab=join','?lab=join&agent=Delta'))
        expect(page.locator('#lab-summary')).to_contain_text('3/3',timeout=45000)
        expect(page.locator('#lab-spawn')).to_be_hidden()
        expect(page.locator('#lab-roster')).to_contain_text('Delta')
        expect(page.locator('#lab-roster li').last).to_contain_text('· 3 m',timeout=12000)
        capture(page,'roster')
        page.locator('#lab-return').click()
        expect(page.locator('#lab-chip')).to_contain_text('3 / 3')
        capture(page,'characters')
        page.locator('#lab-chip').click()
        assert page.evaluate('(k)=>JSON.parse(localStorage.getItem(k)).xp', save)==1000
        assert page.evaluate('(key)=>localStorage.getItem(key)', settings)==preferences
        page.set_viewport_size({'width':390,'height':640})
        assert page.locator('#agent-lab').evaluate('d=>d.scrollWidth<=d.clientWidth')
        capture(page,'mobile')
        third.locator('#lab-chip').click()
        third.locator('#lab-leave').click()
        expect(page.locator('#lab-summary')).to_contain_text('2/3',timeout=15000)
        page.locator('#lab-leave').click()
        page.locator('#lab-leave').click()
        expect(guest.locator('#lab-status')).to_contain_text('closed',timeout=15000)
        guest.close()
        third.close()
        # Validate vehicle recovery on a local guest world using its development fixture.
        page.goto(url+'/island.html?debug&lab=1')
        page.locator('#lab-close').click()
        assert page.evaluate("""() => {
            const {player,A,W} = window.__island;
            for (const type of ['bicycle','motorbike']) {
                const it = W.interactables.find(o => o.id === 'ride:'+type);
                const {x,z} = it;
                player.place(x,0,z);
                A.interact(it.id);
                if (player.vehicle!==type) return false;
                player.pos.set(999,-30,999);
                A.onRespawn();
                if (it.hidden || it.x!==x || it.z!==z || it.object.position.x!==x) return false;
            }
            return true;
        }""")
        # Host XP crosses each tier in one continuous unranked room.
        page.set_viewport_size({'width':1000,'height':720})
        page.locator('#lab-chip').click()
        page.locator('#lab-form button').click()
        expect(page.locator('#lab-summary')).to_contain_text('1/3',timeout=12000)
        for xp,limit in [(2250,5),(3500,7),(6000,10)]:
            page.evaluate('(xp)=>window.__island.grant(xp-window.__island.state.xp)',xp)
            expect(page.locator('#lab-summary')).to_contain_text(f'1/{limit} ',timeout=12000)
        code = page.locator('#lab-link').input_value().split('#')[1]
        for i in range(9):
            simulated=call(url,'join',room=code)
            call(url,'sync',6000,room=code,key=simulated['key'],zone='Cloud Island',
                 ride='bicycle' if i==0 else None,done=['jump'],target='gems')
        expect(page.locator('#lab-roster li')).to_have_count(10,timeout=12000)
        expect(page.locator('#lab-tally')).to_contain_text('1 / 24')
        expect(page.locator('#lab-spawn')).to_be_hidden()
        page.locator('#lab-leave').click()
        page.locator('#lab-leave').click()
        page.goto(url+'/island.html?race=practice&lab=1')
        expect(page.locator('#staging')).to_be_visible(timeout=35000)
        expect(page.locator('#start')).to_be_hidden()
        assert page.locator('#lab-chip').count()==0
        assert not errors, errors
        browser.close()
        print('PASS: 3 browser agents, targets, movement, mobile, vehicle recovery, live tier changes, 10-seat roster and race isolation')


def starter_test(url):
    room=call(url,'create',1000)
    invite=url+'/island.html?lab=join#'+room['room']
    result=subprocess.run([sys.executable,str(SITE/'arena/lab-starter.py.txt'),
                           '--chrome','--agents','2','--seconds','12'],
                          input=invite+'\n',capture_output=True,encoding='utf-8',timeout=105,check=True)
    print(result.stdout,flush=True)
    assert result.stdout.count('team quests')==2
    assert 'jump' in call(url,'sync',1000,room=room['room'],key=room['key'])['completed']
    call(url,'leave',room=room['room'],key=room['key'])
    print('PASS: two starter agents played concurrently and completed a shared quest.')


if __name__=='__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8',errors='replace')
    with tempfile.TemporaryDirectory() as tmp:
        db=Path(tmp)/'agents.sqlite'
        with host(db) as url, host(db) as second:
            api_tests(url,second,db)
            if '--browser' in sys.argv:
                browser_tests(url)
            if '--starter' in sys.argv:
                starter_test(url)
