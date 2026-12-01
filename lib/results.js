import { PROFILES } from './constants';
import { toId } from './session';

/** Фильтры результатов тестов: ?schoolId=&profile= */
export function resultsWhere(params) {
  const where = {};
  const schoolId = toId(params.get('schoolId'));
  if (schoolId) where.schoolId = schoolId;
  const profile = params.get('profile');
  if (PROFILES.includes(profile)) where.leading = profile;
  return where;
}
