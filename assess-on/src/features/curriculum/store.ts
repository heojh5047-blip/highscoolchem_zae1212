import { CurriculumStore, browserFetchJson } from '../../domain/curriculum';

/** 같은 출처(Hosting)의 정적 자료만 읽는다. 한 번 받은 교과군 파일은 탭이 열려 있는 동안 기억한다. */
export const curriculum = new CurriculumStore(browserFetchJson(`${import.meta.env.BASE_URL}curriculum/2022/`));
