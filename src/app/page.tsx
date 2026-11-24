import Image from "next/image";

export default function Home() {
  return (
    <section className="mod-space-lg">
      <div className="cont">
        <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
          <div className="col-span-4 sm:col-span-7">
            <h1 className="h1 mb-5">Welcome to Chirper</h1>
            <p className="body">Lorem ipsum dolor, sit amet consectetur adipisicing elit. Voluptates corrupti perferendis, explicabo, totam esse quis vel ipsam commodi incidunt provident distinctio! Modi cupiditate rerum, ipsa voluptatem omnis veniam? Repudiandae, suscipit.</p>
          </div>
        </div>
      </div>
    </section>
  );
}