import React, { useState } from 'react';
import { Trophy } from 'lucide-react';
import type { Lang, SchoolState } from '../types/school';
import { todayIso, uid } from '../utils/schoolUtils';
import { inputCls, Panel, primaryBtnCls, SectionHeader } from '../components/ui';

export const EcaView: React.FC<{
  state: SchoolState;
  lang: Lang;
  readOnly: boolean;
  onUpdate: (fn: (prev: SchoolState) => SchoolState) => void;
}> = ({ state, lang, readOnly, onUpdate }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const [clubId, setClubId] = useState(state.ecaClubs[0]?.id || '');
  const [studentId, setStudentId] = useState(state.students[0]?.id || '');
  const [eventTitle, setEventTitle] = useState('');
  const [position, setPosition] = useState('1st Place');
  const [points, setPoints] = useState('30');

  const logAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      ecaAchievements: [
        {
          id: uid('ach'),
          clubId,
          studentId,
          eventTitle: eventTitle.trim(),
          position: position.trim() || 'Participant',
          points: Number(points) || 10,
          date: todayIso(),
        },
        ...prev.ecaAchievements,
      ],
    }));
    setEventTitle('');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('ECA & Co-Curricular Activities', 'সহশিক্ষা কার্যক্রম (ECA)')}
        subtitle={tx(
          'Manage sports, debate, science, and cultural clubs alongside student achievements and house points.',
          'খেলাধুলা, বিতর্ক, বিজ্ঞান ও সাংস্কৃতিক ক্লাব পরিচালনা এবং শিক্ষার্থীদের অর্জন ও পয়েন্ট ট্র্যাক করুন।'
        )}
      />

      <div className="grid gap-4 md:grid-cols-2">
        {state.ecaClubs.map((club) => (
          <Panel key={club.id} className="p-5 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">{club.name}</h3>
                <div className="text-xs text-slate-500 mt-0.5">
                  {club.category} · Mentor: {club.mentor}
                </div>
              </div>
              <span className="text-xs font-mono text-slate-600">{club.memberIds.length} members</span>
            </div>
            <div className="text-xs text-slate-600 pt-1">Schedule: {club.schedule}</div>
            <div className="text-xs text-slate-500 border-t border-slate-100 pt-2">
              Members:{' '}
              {club.memberIds
                .map((id) => state.students.find((s) => s.id === id)?.name.split(' ')[0])
                .filter(Boolean)
                .join(', ')}
            </div>
          </Panel>
        ))}
      </div>

      {!readOnly && (
        <Panel className="p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            {tx('Record Student ECA Achievement', 'নতুন ECA অর্জন যুক্ত করুন')}
          </h3>
          <form onSubmit={logAchievement} className="grid gap-3 sm:grid-cols-5 items-end">
            <label className="text-xs text-slate-600">
              Club
              <select className={`${inputCls} mt-1`} value={clubId} onChange={(e) => setClubId(e.target.value)}>
                {state.ecaClubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="text-xs text-slate-600">
              Student
              <select className={`${inputCls} mt-1`} value={studentId} onChange={(e) => setStudentId(e.target.value)}>
                {state.students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
            <label className="text-xs text-slate-600">
              Event Title
              <input className={`${inputCls} mt-1`} required placeholder="Annual Debate" value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs text-slate-600">
                Position
                <input className={`${inputCls} mt-1`} value={position} onChange={(e) => setPosition(e.target.value)} />
              </label>
              <label className="text-xs text-slate-600">
                Points
                <input type="number" className={`${inputCls} mt-1`} value={points} onChange={(e) => setPoints(e.target.value)} />
              </label>
            </div>
            <button type="submit" className={primaryBtnCls}>
              <Trophy className="h-4 w-4" />
              Save
            </button>
          </form>
        </Panel>
      )}

      <Panel className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Date</th>
              <th className="px-4 py-3 text-left font-medium">Student</th>
              <th className="px-4 py-3 text-left font-medium">Club</th>
              <th className="px-4 py-3 text-left font-medium">Event</th>
              <th className="px-4 py-3 text-left font-medium">Position</th>
              <th className="px-4 py-3 text-right font-medium">Points</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.ecaAchievements.map((ach) => {
              const st = state.students.find((s) => s.id === ach.studentId);
              const cl = state.ecaClubs.find((c) => c.id === ach.clubId);
              return (
                <tr key={ach.id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{ach.date}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{st?.name || 'Student'}</td>
                  <td className="px-4 py-3 text-slate-600">{cl?.name || 'Club'}</td>
                  <td className="px-4 py-3 text-slate-800">{ach.eventTitle}</td>
                  <td className="px-4 py-3 text-xs font-medium text-emerald-700">{ach.position}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900">+{ach.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  );
};
