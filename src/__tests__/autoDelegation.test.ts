import { findBestAssignee, resolveAssigneeId } from '@/algorithms/autoDelegation';
import { splitAssignees } from '@/utils/nameUtils';
import { TeamRole } from '@/types/Task';
import { makeTask } from './helpers';

const user = (uid: string, displayName: string, role: TeamRole) => ({ uid, displayName, role });

describe('resolveAssigneeId', () => {
  const users = [user('u1', 'Ayşe Yılmaz', 'dev')];

  it('@isim bilgisini kayıtlı kullanıcıyla eşleştirir', () => {
    expect(resolveAssigneeId('@AyşeYılmaz', users)).toBe('u1');
  });

  it('kayıtlı olmayan isim için sabit bir anahtar üretir', () => {
    expect(resolveAssigneeId('@Veli', users)).toBe('name:veli');
  });

  it('Türkçe harf ve büyük-küçük farkına takılmaz', () => {
    const team = [user('i1', 'İsmail Kalfe', 'dev')];
    expect(resolveAssigneeId('@ismailkalfe', team)).toBe('i1');
    expect(resolveAssigneeId('@ISMAIL KALFE', team)).toBe('i1');
  });

  it('yalnızca ad yazılınca tek eşleşen kişiyi bulur', () => {
    expect(resolveAssigneeId('@Ayşe', users)).toBe('u1');
    const twoAyse = [...users, user('u2', 'Ayşe Kaya', 'qa')];
    expect(resolveAssigneeId('@Ayşe', twoAyse)).toBe('name:ayse');
  });

  it('atanmamış görev için boş döner', () => {
    expect(resolveAssigneeId('Atanmadı', users)).toBe('');
  });
});

describe('findBestAssignee', () => {
  const team = [
    user('d1', 'Deniz', 'design'),
    user('d2', 'Duru', 'design'),
    user('k1', 'Kerem', 'dev'),
  ];

  it('görev metnine uyan roldeki en az yüklü kişiyi seçer', () => {
    const tasks = [makeTask({ assigneeId: 'd1' })];
    expect(findBestAssignee('Logoyu yenile', team, tasks)).toBe('d2');
  });

  it('büyük harfli kısaltmaları tanır', () => {
    expect(findBestAssignee('API bağlantısını kur', team, [])).toBe('k1');
  });

  it('kelimenin ortasındaki benzerliğe takılmaz', () => {
    expect(findBestAssignee('Barkodu yazdır', team, [])).toBeNull();
  });

  it('uygun rol yoksa öneri yapmaz', () => {
    expect(findBestAssignee('Kahve al', team, [])).toBeNull();
  });
});

it('birden fazla kişi yazılmışsa isimleri ayırır', () => {
  expect(splitAssignees('@BüşraYalçın, @İsmailKalfe')).toEqual(['@BüşraYalçın', '@İsmailKalfe']);
  expect(splitAssignees('@Ali ve @Veli Can')).toEqual(['@Ali', '@Veli Can']);
  expect(splitAssignees('Atanmadı')).toEqual(['Atanmadı']);
});
