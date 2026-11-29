import json, sys, os, base64, urllib.request, time
cfg = json.load(open(sys.argv[1])); out = sys.argv[2]; key = os.environ['GEMINI_API_KEY']
model = cfg.get('model', 'gemini-2.5-flash-image'); style = cfg['style']
url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent'
for it in cfg['items']:
    body = {'contents': [{'parts': [{'text': style + '\n\n' + it['prompt']}]}],
            'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': it.get('ar', '1:1')}}}
    req = urllib.request.Request(url, json.dumps(body).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': key})
    try:
        r = json.load(urllib.request.urlopen(req, timeout=120)); n = 0
        for c in r.get('candidates', []):
            for p in c.get('content', {}).get('parts', []):
                if 'inlineData' in p:
                    open(f"{out}/{it['id']}{'_'+str(n) if n else ''}.png", 'wb').write(base64.b64decode(p['inlineData']['data'])); n += 1
                elif 'text' in p: print(it['id'], 'TEXT:', p['text'][:200])
        print(it['id'], 'images:', n, 'finish:', [c.get('finishReason') for c in r.get('candidates', [])], r.get('promptFeedback', ''))
    except urllib.error.HTTPError as e: print(it['id'], 'HTTP', e.code, e.read()[:400])
    except Exception as e: print(it['id'], 'ERR', e)
    time.sleep(2)
