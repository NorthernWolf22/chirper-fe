import type { JSX } from "react";
import { getChirps } from "@/lib/chirps";
import type { Chirp, ChirpsResponse } from "@/types/chirp";
import ChirpComp from "@/components/Chirp";
import Link from "next/link";

//searchParams - this is a Next.js App Router page prop. It allows access to URL query parameters.
type HomeProps = {
  searchParams: Promise<{
    page?: string;
  }>
};

export default async function Home({
  searchParams
}: HomeProps ): Promise<JSX.Element> {
  //pageParam - reads the page query parameter. For example, /?page=2 gives us the string "2"
  const { page: pageParam } = await searchParams;

  //The pageParam is a string by default, it must be converted to a number 
  const requestedPage: number = Number(pageParam);
  
  //check that the requestedPage is a number and that it's a positive integer. 
  //Invalid values e.g. -1 default to page 1.
  const pageNumber: number =
  Number.isInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  //pass the page number as an argument for the getChirps funtion. 
  const chirpsResponse: ChirpsResponse = await getChirps(pageNumber);

  //extract the chirps array from the data wrapper that laravel wraps it in 
  const chirps: Chirp[] = chirpsResponse.data;

  return (
    <section className="mod-space-lg">
      <div className="cont">
        <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
          <div className="col-span-4 sm:col-span-7">
            <div>
              <h1 className="h1 mb-5">Chirps</h1>
              <p className="mb-5">
                Showing {chirpsResponse.meta.from ?? 0} - {chirpsResponse.meta.to ?? 0}
                {' '} of {chirpsResponse.meta.total} Chirps
              </p>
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

              {
                //chirpsResponse.meta.last_page > 1 means only display navigation if there is more than 1 page
                //checks whether links.prev and links.next exists
                //current_page determines which page is currently being displayed
                chirpsResponse.meta.last_page > 1 && (
                  <nav aria-label="Chirp pagination">
                    {chirpsResponse.links.prev && (
                      <Link href={`/?page=${chirpsResponse.meta.current_page - 1}`}>
                        Prev
                      </Link>
                    )}

                    <p className="body">
                      Page {chirpsResponse.meta.current_page} of {chirpsResponse.meta.last_page}
                    </p>

                    {chirpsResponse.links.next && (
                      <Link href={`/?page=${chirpsResponse.meta.current_page + 1}`}>
                        Next
                      </Link>
                    )}
                  </nav>
                )
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}