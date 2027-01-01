'use client';

import { useRef, useState, type CSSProperties } from 'react';
import type { CollectionItem } from '@/lib/data';
import BackButton from '@/components/BackButton';
import { FestivalMark } from '@/components/ThemeProvider';
import { bookCategory, categoriesForBooks } from '@/lib/book-categories';

function BookCover({ book }: { book: CollectionItem }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="col-book-cover">
      {book.cover && !failed ? (
        <img src={book.cover} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="col-book-title" lang={/^[\x00-\x7f]+$/.test(book.title) ? 'en' : undefined}>{book.title}</span>
      )}
    </span>
  );
}

function BookSpine({ title }: { title: string }) {
  // 拉丁字母和空格比汉字窄，长书名留出多列排版的空间。
  const length = Array.from(title).reduce((sum, char) => sum + (/^[\x00-\x7f]$/.test(char) ? 0.6 : 1), 0);
  const width = Math.min(4.5, 1.5 + length * 0.1);
  return (
    <span className="col-spine" style={{ '--spine-width': width + 'rem' } as CSSProperties}>
      <span className="col-spine-title">{title}</span>
    </span>
  );
}

export default function CollectionCard({ items }: { items: CollectionItem[] }) {
  const [group, setGroup] = useState('');
  const [category, setCategory] = useState('');
  const [selected, setSelected] = useState<CollectionItem | null>(null);
  const desk = useRef<HTMLDialogElement>(null);
  const groups = categoriesForBooks(items);
  const subjects = groups.find(item => item.name === group)?.subjects;
  const counts = new Map<string, number>();
  for (const book of items) {
    const name = bookCategory(book);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const count = (names: string[]) => names.reduce((sum, name) => sum + (counts.get(name) ?? 0), 0);
  const books = items.filter(book => category ? bookCategory(book) === category :
    !subjects || subjects.includes(bookCategory(book)));

  function chooseGroup(name: string) {
    setGroup(name);
    setCategory('');
  }

  // 从左上角开始逐层放满，藏书超出三层时允许横向翻阅。
  const perShelf = Math.max(7, Math.ceil(books.length / 3));
  const shelves = [0, 1, 2].map(row => books.slice(row * perShelf, (row + 1) * perShelf));

  function openBook(book: CollectionItem) {
    setSelected(book);
    desk.current?.showModal();
  }

  return (
    <main className="collection-page">
      <header className="collection-header">
        <h1>书斋</h1>
        <BackButton />
      </header>

      <nav className="book-categories" aria-label="藏书分类">
        <div className="book-groups">
          <button type="button" aria-pressed={!group} onClick={() => chooseGroup('')}>
            全部藏书 <span>{items.length}</span>
          </button>
          {groups.map(item => (
            <button type="button" key={item.name} aria-pressed={group === item.name} onClick={() => chooseGroup(item.name)}>
              {item.name} <span>{count(item.subjects)}</span>
            </button>
          ))}
        </div>
        {subjects && (
          <div className="book-subjects" role="group" aria-label={group}>
            <button type="button" aria-pressed={!category} onClick={() => setCategory('')}>全部</button>
            {subjects.map(name => (
              <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>
                {name} <span>{counts.get(name) ?? 0}</span>
              </button>
            ))}
          </div>
        )}
      </nav>

      <div className="col-shelves">
        <FestivalMark className="shelf-festival" />
        {shelves.map((shelf, row) => (
          <div className="col-shelf" key={row}>
            {shelf.map((book) => (
              <button type="button" key={book.id} aria-label={book.title} aria-haspopup="dialog" onClick={() => openBook(book)}>
                <BookSpine title={book.title} />
              </button>
            ))}
          </div>
        ))}
        {!books.length && <p className="col-empty">{group ? (category || group) + '暂时没有藏书' : '书斋还空着，等我读完再来补。'}</p>}
      </div>

      <dialog
        className="col-desk"
        aria-labelledby="col-book-name"
        ref={desk}
        onClose={() => setSelected(null)}
        onClick={(event) => { if (event.target === desk.current) desk.current.close(); }}
      >
        {selected && (
          <div className="col-desk-view">
            <FestivalMark className="desk-festival" />
            <button type="button" className="col-return" onClick={() => desk.current?.close()}>← 返回书架</button>
            <article className="col-card">
              <BookCover book={selected} key={selected.id} />
              <div className="col-card-info">
                {selected.category && <p className="col-category">{selected.category}</p>}
                <h2 id="col-book-name">{selected.title}</h2>
                {selected.subtitle && <p className="col-card-sub">{selected.subtitle}</p>}
                {selected.rating && <p className="col-card-rating">{selected.rating}</p>}
                {selected.note && <p className="col-card-note">{selected.note}</p>}
                {selected.link && <a href={selected.link} target="_blank" rel="noopener">查看链接 ↗</a>}
              </div>
            </article>
          </div>
        )}
      </dialog>
    </main>
  );
}
