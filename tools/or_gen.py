# OpenRouter (Gemini Nano Banana) generator: items may carry reference images from refs/
import json, sys, os, base64, urllib.request, time
cfg = json.load(open(sys.argv[1])); out = sys.argv[2]; key = os.environ['OPENROUTER_API_KEY']
model = cfg.get('or_model', 'google/gemini-2.5-flash-image')
for it in cfg['items']:
    content = [{'type': 'text', 'text': it['prompt']}]
    for r in it.get('refs', []):
        b = base64.b64encode(open(r, 'rb').read()).decode()
        content.append({'type': 'image_url', 'image_url': {'url': 'data:image/jpeg;base64,' + b}})
    body = {'model': model, 'messages': [{'role': 'user', 'content': content}], 'modalities': ['image', 'text'],
            'image_config': {'aspect_ratio': it.get('ar', '16:9')}}
    req = urllib.request.Request('https://openrouter.ai/api/v1/chat/completions', json.dumps(body).encode(),
                                 {'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key})
    try:
        r = json.load(urllib.request.urlopen(req, timeout=180)); n = 0
        for ch in r.get('choices', []):
            for im in ch.get('message', {}).get('images', []) or []:
                u = im['image_url']['url']; open(f"{out}/{it['id']}{'_'+str(n) if n else ''}.png", 'wb').write(base64.b64decode(u.split(',', 1)[1])); n += 1
        print(it['id'], 'images:', n, 'cost:', r.get('usage', {}).get('cost'))
    except urllib.error.HTTPError as e: print(it['id'], 'HTTP', e.code, e.read()[:400])
    except Exception as e: print(it['id'], 'ERR', e)
    time.sleep(1)
