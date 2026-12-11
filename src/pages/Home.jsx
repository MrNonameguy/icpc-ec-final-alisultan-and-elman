import PageHeader from '../components/PageHeader.jsx';

// Страница-заглушка: содержимое будет добавлено в следующих версиях
export default function Home() {
  return (
    <>
      <PageHeader eyebrow="В разработке" title="Главная" subtitle="Главная страница появится в следующей версии: описание ICPC и таймер до ближайшего контеста." />
      <section className="container">
        <p className="notice">Раздел находится в разработке 🚧</p>
      </section>
    </>
  );
}
