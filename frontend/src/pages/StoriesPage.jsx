import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import ChildTopbar from '../components/ChildTopbar.jsx';
import { STORY_TOPICS } from '../data/stories.js';

const ALL_STORIES = STORY_TOPICS.flatMap((t) => t.stories.map((s) => ({ ...s, topicId: t.id, topicName: t.name })));

function lsKey(childId, name) {
  return `iqaz.stories.${name}.${childId || 'anon'}`;
}
function loadList(childId, name) {
  try {
    const raw = localStorage.getItem(lsKey(childId, name));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function saveList(childId, name, list) {
  try {
    localStorage.setItem(lsKey(childId, name), JSON.stringify(list));
  } catch {
    // bỏ qua nếu localStorage không khả dụng
  }
}

export default function StoriesPage() {
  const { child } = useAuth();
  const [topicId, setTopicId] = useState(null);
  const [storyId, setStoryId] = useState(null);
  const [reading, setReading] = useState(() => loadList(child?.id, 'reading'));
  const [favorites, setFavorites] = useState(() => loadList(child?.id, 'favorites'));

  const topic = STORY_TOPICS.find((t) => t.id === topicId) || null;
  const story = ALL_STORIES.find((s) => s.id === storyId) || null;

  function openStory(s) {
    setStoryId(s.id);
    setTopicId(s.topicId);
    setReading((prev) => {
      const next = [s.id, ...prev.filter((id) => id !== s.id)].slice(0, 6);
      saveList(child?.id, 'reading', next);
      return next;
    });
  }

  function toggleFavorite(id) {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      saveList(child?.id, 'favorites', next);
      return next;
    });
  }

  if (story) {
    return (
      <div className="app-shell">
        <ChildTopbar child={child} />
        <div className="container" style={{ maxWidth: 640 }}>
          <button className="btn btn-ghost btn-sm mb-16" onClick={() => setStoryId(null)}>← Quay lại</button>
          <div className="card">
            <div style={{ fontSize: 56, textAlign: 'center' }}>{story.cover}</div>
            <div className="flex-between">
              <h2 className="mt-0" style={{ marginBottom: 0 }}>{story.title}</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => toggleFavorite(story.id)}>
                {favorites.includes(story.id) ? '❤️ Đã thích' : '🤍 Yêu thích'}
              </button>
            </div>
            <p className="muted" style={{ fontSize: 13 }}>⏱ {story.minutes} phút đọc · {story.topicName}</p>
            <div style={{ whiteSpace: 'pre-line', lineHeight: 1.7, fontSize: 16 }}>{story.content}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container">
        <h1 style={{ fontSize: 28 }}>📚 Truyện online</h1>
        <p className="muted mb-24">Chọn một chủ đề truyện để bắt đầu đọc.</p>

        {(reading.length > 0 || favorites.length > 0) && (
          <div className="grid grid-2 mb-24">
            <StoryShelf title="📖 Đang đọc dở" ids={reading} onOpen={openStory} emptyText="Chưa có truyện nào đang đọc." />
            <StoryShelf title="❤️ Truyện yêu thích" ids={favorites} onOpen={openStory} emptyText="Chưa có truyện yêu thích." />
          </div>
        )}

        {!topic && (
          <div className="grid grid-3">
            {STORY_TOPICS.map((t) => (
              <button
                key={t.id}
                className="thumb-card"
                style={{ textAlign: 'left', cursor: 'pointer', padding: 0 }}
                onClick={() => setTopicId(t.id)}
              >
                <div className="thumb" style={{ background: t.gradient }}>
                  <span className="thumb-icon">{t.icon}</span>
                </div>
                <div className="thumb-body">
                  <div style={{ fontWeight: 700, fontSize: 17 }}>{t.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{t.stories.length} truyện</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {topic && (
          <>
            <button className="btn btn-ghost btn-sm mb-16" onClick={() => setTopicId(null)}>← Tất cả chủ đề</button>
            <h2 className="mt-0">{topic.icon} {topic.name}</h2>
            <div className="grid grid-3">
              {topic.stories.map((s) => (
                <div key={s.id} className="card-sm" style={{ border: '2px solid var(--border)' }}>
                  <button
                    onClick={() => openStory({ ...s, topicId: topic.id, topicName: topic.name })}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', width: '100%', textAlign: 'center' }}
                  >
                    <div style={{ fontSize: 40 }}>{s.cover}</div>
                    <div style={{ fontWeight: 700 }}>{s.title}</div>
                    <div className="muted" style={{ fontSize: 12 }}>⏱ {s.minutes} phút</div>
                  </button>
                  <button className="btn btn-ghost btn-sm mt-8 btn-block" onClick={() => toggleFavorite(s.id)}>
                    {favorites.includes(s.id) ? '❤️ Đã thích' : '🤍 Thích'}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StoryShelf({ title, ids, onOpen, emptyText }) {
  const items = ids.map((id) => ALL_STORIES.find((s) => s.id === id)).filter(Boolean);
  return (
    <div className="card-sm" style={{ border: '2px solid var(--border)' }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>
      {items.length === 0 && <p className="muted" style={{ fontSize: 13 }}>{emptyText}</p>}
      <div className="flex-col gap-8">
        {items.map((s) => (
          <button
            key={s.id}
            onClick={() => onOpen(s)}
            className="flex-between"
            style={{ background: 'none', border: 'none', cursor: 'pointer', width: '100%', padding: '4px 0' }}
          >
            <span>{s.cover} {s.title}</span>
            <span className="muted" style={{ fontSize: 12 }}>{s.topicName}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
