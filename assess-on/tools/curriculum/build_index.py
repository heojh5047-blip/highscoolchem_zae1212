"""public/curriculum/<버전>/ 안의 교과군 파일을 모아 index.json을 만든다.

사용: python3 build_index.py public/curriculum/2022
- 앱은 index.json만 먼저 받고, 성취기준 코드의 과목 접두어(예: 12화학)로 필요한 교과군 파일만 내려받는다.
- 같은 접두어가 한 파일 안에서 두 과목에 있으면 실패한다. 다른 파일끼리 겹치는 접두어는 허용하고
  알려 준다(앱은 문항정보표 과목명으로 고르고, 고를 수 없으면 '판단 불가'로 표시).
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
                owner.setdefault(p, []).append(f'{f}:{s["name"]}')
        groups.append({'group': d['group'], 'file': f, 'generatedAt': d['generatedAt'], 'subjects': subjects, 'excluded': excluded})
    # 서로 다른 별책이 같은 접두어를 쓰는 경우(예: 12심독 = 심화 영어 독해와 작문 / 심화 독일어).
    # 코드만으로는 과목을 가를 수 없으므로 앱은 문항정보표의 과목명으로 고른다.
    shared = {p: v for p, v in owner.items() if len(v) > 1}
    for p, v in shared.items():
        if len({x.split(':')[0] for x in v}) < len(v):
            raise SystemExit(f'접두어 {p}가 한 파일 안에서 중복: {v}')
        print(f'접두어 공유: {p} → {v}')
    index = {'schema': 1, 'curriculum': curriculum, 'groups': groups}
    with open(os.path.join(out_dir, 'index.json'), 'w', encoding='utf-8') as fp:
        json.dump(index, fp, ensure_ascii=False, separators=(',', ':'))
    for g in groups:
        print(f"{g['file']}: 탑재 {len(g['subjects'])}과목 / 제외 {len(g['excluded'])}과목")


if __name__ == '__main__':
    main(sys.argv[1])
