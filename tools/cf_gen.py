import json, sys, os, base64, urllib.request, time
cfg = json.load(open(sys.argv[1])); out = sys.argv[2]
acc, tok = os.environ['CF_ACCOUNT_ID'], os.environ['CF_API_TOKEN']
model = cfg.get('cf_model', '@cf/black-forest-labs/flux-1-schnell'); style = cfg['style']
url = f'https://api.cloudflare.com/client/v4/accounts/{acc}/ai/run/{model}'
for it in cfg['items']:
    for v in range(cfg.get('variants', 2)):
        body = {'prompt': (it['prompt'] + ' ' + style).strip()[:2000], 'steps': 8}
        if v: body['prompt'] = body['prompt'].replace('front three-quarter view', 'slight side angle view') + ('' if v < 2 else ' Smiling widely.')
        req = urllib.request.Request(url, json.dumps(body).encode(), {'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok})
        try:
            r = json.load(urllib.request.urlopen(req, timeout=120))
            img = r.get('result', {}).get('image')
            if img: open(f"{out}/{it['id']}_{v}.jpg", 'wb').write(base64.b64decode(img)); print(it['id'], v, 'ok')
            else: print(it['id'], v, 'no image', str(r)[:300])
        except urllib.error.HTTPError as e: print(it['id'], v, 'HTTP', e.code, e.read()[:400])
        except Exception as e: print(it['id'], v, 'ERR', e)
        time.sleep(1)
