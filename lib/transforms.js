// Серверные преобразования данных перед сохранением.

export function eventTransform(data) {
  if (data.startsAt !== undefined) {
    const d = new Date(data.startsAt);
    if (Number.isNaN(d.getTime())) return { error: 'validation', field: 'startsAt' };
    data.startsAt = d;
  }
  if (data.descriptionKk === undefined) data.descriptionKk = '';
  if (data.descriptionRu === undefined) data.descriptionRu = '';
  return null;
}

export function fillEmpty(fields) {
  return (data) => {
    for (const f of fields) if (data[f] === undefined) data[f] = '';
    return null;
  };
}
