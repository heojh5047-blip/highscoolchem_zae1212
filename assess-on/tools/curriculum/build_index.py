"""public/curriculum/<버전>/ 안의 교과군 파일을 모아 index.json을 만든다.

사용: python3 build_index.py public/curriculum/2022
- 앱은 index.json만 먼저 받고, 성취기준 코드의 과목 접두어(예: 12화학)로 필요한 교과군 파일만 내려받는다.
- 같은 접두어가 두 파일에 있으면 실패한다(어느 쪽이 맞는지 앱이 판단할 수 없음).
"""
import json
import os
import sys


def main(out_dir):
    files = sorted(f for f in os.listdir(out_dir) if f.endswith('.json') and f != 'index.json')
    groups, owner = [], {}
    curriculum = None
    for f in files:
        d = json.load(open(os.path.join(out_dir, f), encoding='utf-8'))
        if d.get('schema') != 1:
            raise SystemExit(f'{f}: 지원하지 않는 schema {d.get("schema")}')
        if curriculum is None:
            curriculum = d['curriculum']
        elif curriculum != d['curriculum']:
            raise SystemExit(f'{f}: 교육과정 버전이 섞여 있음')
        subjects = [{'name': s['name'], 'prefixes': s['prefixes'], 'count': len(s['standards'])} for s in d['subjects']]
        excluded = [{'name': s['name'], 'prefixes': s['prefixes'], 'reason': s['reason']} for s in d.get('excluded', [])]
        for s in subjects + excluded:
            for p in s['prefixes']:
                if p in owner:
                    raise SystemExit(f'접두어 {p} 중복: {owner[p]} / {f}')
                owner[p] = f
        groups.append({'group': d['group'], 'file': f, 'generatedAt': d['generatedAt'], 'subjects': subjects, 'excluded': excluded})
    index = {'schema': 1, 'curriculum': curriculum, 'groups': groups}
    with open(os.path.join(out_dir, 'index.json'), 'w', encoding='utf-8') as fp:
        json.dump(index, fp, ensure_ascii=False, separators=(',', ':'))
    for g in groups:
        print(f"{g['file']}: 탑재 {len(g['subjects'])}과목 / 제외 {len(g['excluded'])}과목")


if __name__ == '__main__':
    main(sys.argv[1])
