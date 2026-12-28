import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Heart } from 'lucide-react';
import ChildTopbar from '../components/ChildTopbar.jsx';
import PageHeader from '../components/PageHeader.jsx';
import BackButton from '../components/BackButton.jsx';
import Tile from '../components/Tile.jsx';
import Pic from '../components/Pic.jsx';
import { STORY_TOPICS } from '../data/stories.js';

const TINTS = ['yellow', 'sky', 'coral', 'mint', 'peach'];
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
    const liked = favorites.includes(story.id);
    return (
      <div className="app-shell">
        <ChildTopbar child={child} />
        <div className="container">
          <article className="reader">
            <BackButton onClick={() => setStoryId(null)} />
            <div className="reader-cover"><Pic char={story.cover} size={144} /></div>
            <h1>{story.title}</h1>
            <div className="section-head">
              <span className="muted">{story.topicName}, đọc khoảng {story.minutes} phút</span>
              <button className="btn btn-outline btn-sm" aria-pressed={liked} onClick={() => toggleFavorite(story.id)}>
                <Heart size={18} fill={liked ? '#e8354f' : 'none'} color={liked ? '#e8354f' : 'currentColor'} aria-hidden="true" />
                {liked ? 'Đã thích' : 'Yêu thích'}
              </button>
            </div>
            <div className="reader-body">{story.content}</div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      {!topic && (
        <PageHeader tone="yellow" title="Hôm nay đọc truyện gì?" pics={['🏰', '📖', '🐢']}>
          Truyện ngắn vài phút, hợp để đọc trước giờ đi ngủ.
        </PageHeader>
      )}
      <div className="container">
        {!topic && (
          <>
            <div className="grid grid-3 tiles mb-24">
              {STORY_TOPICS.map((t, i) => (
                <Tile key={t.id} index={i + 1} title={t.name} note={`${t.stories.length} truyện`} pic={t.icon} onClick={() => setTopicId(t.id)} />
              ))}
            </div>
            {(reading.length > 0 || favorites.length > 0) && (
              <div className="grid grid-2">
                <StoryShelf title="Đọc gần đây" ids={reading} onOpen={openStory} emptyText="Truyện bé mở sẽ hiện ở đây." />
                <StoryShelf title="Truyện yêu thích" ids={favorites} onOpen={openStory} emptyText="Bấm hình trái tim ở truyện bé thích để lưu vào đây." />
              </div>
            )}
          </>
        )}

        {topic && (
          <>
            <BackButton onClick={() => setTopicId(null)}>Tất cả thể loại</BackButton>
            <div className="section-head">
              <h2><Pic char={topic.icon} size={52} /> {topic.name}</h2>
            </div>
            <div className="grid grid-3 words">
              {topic.stories.map((s, i) => {
                const liked = favorites.includes(s.id);
                return (
                  <div key={s.id} className={`story-card tint-${TINTS[i % TINTS.length]}`}>
                    <button type="button" className="story-open" onClick={() => openStory({ ...s, topicId: topic.id, topicName: topic.name })}>
                      <span className="story-cover"><Pic char={s.cover} size={84} /></span>
                      <span className="story-meta" style={{ display: 'block' }}>
                        <strong>{s.title}</strong>
                        <span className="muted small">{s.minutes} phút</span>
                      </span>
                    </button>
                    <button type="button" className={`heart${liked ? ' on' : ''}`} aria-pressed={liked} aria-label={`Yêu thích truyện ${s.title}`} onClick={() => toggleFavorite(s.id)}>
                      <Heart size={22} aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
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
    <div className="card">
      <h3>{title}</h3>
      {items.length === 0 && <p className="muted small">{emptyText}</p>}
      {items.map((s) => (
        <button key={s.id} type="button" onClick={() => onOpen(s)} className="shelf-row">
          <Pic char={s.cover} size={32} /> {s.title}
        </button>
      ))}
    </div>
  );
}
