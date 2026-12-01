export default function AboutPage() {
  return (
    <section className="card shadow-sm">
      <div className="card-body p-4">
        <h1 className="card-title">O aplikacji</h1>
        <p>
          Cars Client to aplikacja React współpracująca z Cars.API. Umożliwia przeglądanie,
          dodawanie i edytowanie samochodów, przypisywanie wyposażenia, zarządzanie galerią zdjęć
          oraz oznaczanie ulubionych aut.
        </p>
        <h2 className="h4 mt-4">Konta użytkowników</h2>
        <ul>
          <li>rejestracja z potwierdzeniem adresu e-mail,</li>
          <li>logowanie z wykorzystaniem tokenu JWT dołączanego automatycznie do żądań,</li>
          <li>resetowanie zapomnianego hasła,</li>
          <li>role <strong>User</strong> i <strong>Admin</strong> – usuwanie samochodów i zdjęć jest dostępne tylko dla administratora,</li>
          <li>osobna lista ulubionych samochodów dla każdego użytkownika.</li>
        </ul>
        <h2 className="h4 mt-4">Technologie</h2>
        <p className="mb-0">
          React, React Router, React Hook Form, TanStack Query, Axios, Zustand, Bootstrap,
          ASP.NET Core, ASP.NET Core Identity, Entity Framework Core.
        </p>
      </div>
    </section>
  )
}
