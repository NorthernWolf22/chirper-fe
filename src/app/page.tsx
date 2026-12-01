import type { JSX } from "react";
import { getChirps } from "@/lib/chirps";
import type { Chirp } from "@/types/chirp";
import ChirpComp from "@/components/Chirp";

export default async function Home(): Promise<JSX.Element> {
  const chirps: Chirp[] = await getChirps();

  return (
    <section className="mod-space-lg">
      <div className="cont">
        <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
          <div className="col-span-4 sm:col-span-7">
            <div>
              <h1 className="h1 mb-5">Chirps</h1>
              {
                chirps.length === 0 ? (
                  <p>No chirps have been posted yet.</p>
                ) : (
                  <>
                    { 
                      chirps.map((chirp: Chirp): JSX.Element => (
                        <ChirpComp chirp={chirp} key={chirp.id} />
                      )) 
                    }
                  </>
                )
              }

            </div>
          </div>
        </div>
      </div>
    </section>
  );
}