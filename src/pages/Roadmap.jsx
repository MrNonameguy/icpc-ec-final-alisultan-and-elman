import PageHeader from '../components/PageHeader.jsx';

// Страница-заглушка: содержимое будет добавлено в следующих версиях
export default function Roadmap() {
  return (
    <>
      <PageHeader eyebrow="В разработке" title="Как начать" subtitle="Здесь появится пошаговый план изучения алгоритмов." />
      <section className="container">
        <p className="notice">Раздел находится в разработке 🚧</p>
      </section>
    </>
  );
}
