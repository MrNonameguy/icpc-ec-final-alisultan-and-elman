import PageHeader from '../components/PageHeader.jsx';

// Страница-заглушка: содержимое будет добавлено в следующих версиях
export default function Teams() {
  return (
    <>
      <PageHeader eyebrow="В разработке" title="Команды" subtitle="Здесь появятся команды клуба: составы, роли участников и тренеры." />
      <section className="container">
        <p className="notice">Раздел находится в разработке 🚧</p>
      </section>
    </>
  );
}
