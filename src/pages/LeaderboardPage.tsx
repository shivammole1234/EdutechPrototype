import React, { useEffect, useMemo, useState } from 'react';
import { Award, Medal, Trophy } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { userService } from '@/services/userService';
import { useAuthStore } from '@/stores/useAuthStore';
import { User } from '@/types';

export const LeaderboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const [students, setStudents] = useState<User[]>([]);

  useEffect(() => {
    userService.getStudents().then(setStudents);
  }, []);

  const rankedStudents = useMemo(
    () =>
      [...students].sort(
        (a, b) => (b.performanceScore ?? 0) - (a.performanceScore ?? 0)
      ),
    [students]
  );
  const currentUserRank = rankedStudents.findIndex((student) => student.id === user?.id) + 1;
  const podiumIcons = [Trophy, Medal, Award];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">Student Leaderboard</h2>
        <p className="mt-0.5 text-xs sm:text-sm text-[var(--text-secondary)]">
          Compare student performance scores across the learning community.
        </p>
      </div>

      {user?.role === 'STUDENT' && (
        <Card className="flex items-center justify-between gap-4 p-4">
          <div>
            <p className="text-xs text-[var(--text-muted)]">Your current rank</p>
            <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
              {currentUserRank ? `#${currentUserRank}` : 'Not ranked'}
              {currentUserRank > 0 && rankedStudents.length > 0 && (
                <span className="ml-2 text-xs font-normal text-[var(--text-muted)]">
                  of {rankedStudents.length} students
                </span>
              )}
            </p>
          </div>
          <Badge variant="primary" size="sm">
            {user.performanceScore ?? 0} performance points
          </Badge>
        </Card>
      )}

      {rankedStudents.length >= 3 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {rankedStudents.slice(0, 3).map((student, index) => {
            const Icon = podiumIcons[index];
            return (
              <Card
                key={student.id}
                className={`p-5 text-center ${index === 0 ? 'md:-mt-2 md:mb-2 border-amber-500/40' : ''}`}
              >
                <Icon
                  className={`mx-auto h-7 w-7 ${
                    index === 0
                      ? 'text-amber-500'
                      : index === 1
                      ? 'text-slate-400'
                      : 'text-orange-700 dark:text-orange-400'
                  }`}
                />
                <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Rank #{index + 1}
                </p>
                <p className="mt-1 font-bold text-[var(--text-primary)]">{student.name}</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{student.batchName || 'Student'}</p>
                <p className="mt-3 font-mono text-lg font-bold text-[var(--text-primary)]">
                  {student.performanceScore ?? 0}
                  <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">pts</span>
                </p>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-default)] bg-[var(--bg-surface-secondary)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Rank</th>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Batch</th>
                <th className="px-4 py-3 text-right font-semibold">Performance points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {rankedStudents.map((student, index) => {
                const isCurrentUser = student.id === user?.id;
                return (
                  <tr
                    key={student.id}
                    className={isCurrentUser ? 'bg-[var(--bg-surface-active)]' : 'hover:bg-[var(--bg-surface-hover)]'}
                  >
                    <td className="px-4 py-3.5 font-mono font-bold text-[var(--text-primary)]">#{index + 1}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={student.avatar}
                          alt=""
                          className="h-8 w-8 rounded-full bg-[var(--bg-surface-secondary)] object-cover"
                        />
                        <span className="font-semibold text-[var(--text-primary)]">
                          {student.name}
                          {isCurrentUser && <span className="ml-2 text-[10px] text-[var(--text-muted)]">(You)</span>}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)]">{student.batchName || '—'}</td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold text-[var(--text-primary)]">
                      {student.performanceScore ?? 0}
                    </td>
                  </tr>
                );
              })}
              {rankedStudents.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-[var(--text-muted)]">
                    Loading student rankings...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
