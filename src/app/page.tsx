import type { JSX } from "react";
import { getChirps } from "@/lib/chirps";
import type { Chirp, ChirpsResponse } from "@/types/chirp";
import ChirpComp from "@/components/Chirp";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleLeft, faAngleRight, faAnglesLeft, faAnglesRight } from '@fortawesome/free-solid-svg-icons';

//searchParams - this is a Next.js App Router page prop. It allows access to URL query parameters.
type HomeProps = {
  searchParams: Promise<{
    page?: string;
  }>
};

export default async function Home({
  searchParams
}: HomeProps): Promise<JSX.Element> {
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

  //if a user attempts to select a page which does not exist (eg /?page=33 if there are onlt 5 pages) then redirect to the last available page.
  if (pageNumber > chirpsResponse.meta.last_page && chirpsResponse.meta.last_page > 0) {
    redirect(`/?page=${chirpsResponse.meta.last_page}`);
  }

  //Creates an array containing each available page number. eg. if first you have 5 pages worth of chirps it is [1, 2, 3, 4, 5]
  const pageNumbers: number[] = Array.from(
    { length: chirpsResponse.meta.last_page },
    (_: unknown, index: number): number => index + 1
  );

  //extract the chirps array from the data wrapper that laravel wraps it in 
  const chirps: Chirp[] = chirpsResponse.data;

  return (
    <section className="mod-space-lg">
      <div className="cont">
        <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
          <div className="col-span-4 sm:col-span-7">
            <div>
              <h1 className="h1 mb-5">Chirps</h1>

              <div className="my-5 border border-amber-400 p-3"     >
                  <p>Lorem ipsum, dolor sit amet consectetur adipisicing elit. Iusto id neque ipsa. <a href="#">a default anchor link style</a> Exercitationem quasi iure modi dolorum facere, autem consequatur labore asperiores nesciunt quis similique, quos deleniti? Nemo, unde sequi!</p>
                  <br />
                  <a href="#" className="a--btn">link looks like btn</a>
                  <br /> <br />
                  <a href="#" className="a--circle-btn"><span>1</span></a>
                  <br /> <br />
                  <a href="#" className="a--xlg">nav link</a>
              </div>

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
                    <p className="w-full mb-3">
                      Page {chirpsResponse.meta.current_page} of {chirpsResponse.meta.last_page}
                    </p>

                    <div className="flex flex-wrap justify-content items-center w-fit m-auto">
                      {chirpsResponse.links.first && chirpsResponse.meta.current_page > 1 && (
                        <Link
                          href="/?page=1"
                          aria-label="Go to first page"
                          className="a--circle-btn mr-5"
                        >
                          <FontAwesomeIcon icon={faAnglesLeft} className="inline-block" width={20} height={20} />
                        </Link>
                      )}

                      {chirpsResponse.links.prev && (
                        <Link
                          href={`/?page=${chirpsResponse.meta.current_page - 1}`}
                          aria-label="Go to previous page"
                          className="a--circle-btn"
                        >
                          <FontAwesomeIcon icon={faAngleLeft} className="inline-block" width={20} height={20} />
                        </Link>
                      )}

                      <ul aria-label="Pagination pages" className="flex justify-center items-center mx-5">
                        {pageNumbers.map((pageNumber: number): JSX.Element => (
                          <li key={pageNumber}>
                            <Link
                              href={`/?page=${pageNumber}`}
                              aria-current={
                                pageNumber === chirpsResponse.meta.current_page
                                  ? 'page'
                                  : undefined
                              }
                              aria-label={`Go to page ${pageNumber}`}
                              className="a--circle-btn mr-3"
                            >
                              <span>{pageNumber}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>



                      {chirpsResponse.links.next && (
                        <Link
                          href={`/?page=${chirpsResponse.meta.current_page + 1}`}
                          aria-label="Go to next page"
                          className="a--circle-btn"
                        >
                          <FontAwesomeIcon icon={faAngleRight} className="inline-block" width={20} height={20} />
                        </Link>
                      )}

                      {chirpsResponse.links.last && chirpsResponse.meta.current_page < chirpsResponse.meta.last_page && (
                        <Link
                          href={`/?page=${chirpsResponse.meta.last_page}`}
                          aria-label="Go to last page"
                          className="a--circle-btn ml-5"
                        >
                          <FontAwesomeIcon icon={faAnglesRight} className="inline-block" width={20} height={20} />
                        </Link>
                      )}
                    </div>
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

//aria-current="page" identifies the currently selected page to assistive technologies.
//aria-label provides a clear description of each link's purpose.
//