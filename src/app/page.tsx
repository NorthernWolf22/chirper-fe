"use client";

import { getCsrfCookie, getXsrfToken } from "@/lib/api";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";


export default function Home(): React.JSX.Element {
  const { user, loading, logout } = useAuth();
  const [message, setMessage] = useState<string>('');

  //temp test - can the apiResquest retrieve and store the laravel cookie
  async function handleTest(): Promise<void> {
    try {
      await getCsrfCookie();

      const xsrfToken = getXsrfToken();

      setMessage(
        xsrfToken
          ? 'CSRF cookie retrieved successfully.'
          : 'CSRF cookie was not found.'
      );
    } catch {
      setMessage('Unable to retrieve CSRF cookie.');
    }
  }


  if(loading) {
    return <p>Checking authentication...</p>
  }


  return (
    // <section className="mod-space-lg">
    //   <div className="cont">
    //     <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
    //       <div className="col-span-4 sm:col-span-7">
    //         <h1 className="h1 mb-5">Welcome to Chirper</h1>
    //         <div className="body-lg mb-2">Chirp about your day</div>
    //         <p className="body mb-5">Lorem ipsum dolor, sit amet consectetur adipisicing elit. Voluptates corrupti perferendis, explicabo, totam esse quis vel ipsam commodi <a href="#">default anchor</a> incidunt provident distinctio! Modi cupiditate rerum, ipsa voluptatem omnis veniam? Repudiandae, suscipit.</p>
    //         <button className="btn mr-5">
    //           a default button
    //         </button>
    //         <a href="" className="a--btn">
    //           anchor with class btn
    //         </a>
    //       </div>
    //     </div>
    //   </div>
    // </section>

    <section className="mod-space-lg">
      <div className="cont">
        <div className="grid grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-6 mb-10">
          <div className="col-span-4 sm:col-span-7">
            <h1 className="h1 mb-5">Chirper API Test</h1>

            <button className="btn mr-5" onClick={handleTest}>
              Test CSRF Cookie
            </button>
            {
              user ? (
                <>
                  <p className="body">Welcome {user.name}</p>
                  <button className="brn mr-5" onClick={logout}>
                    Test the logout
                  </button>
                </>
              ) : (
                <p className="body">You're not logged in.</p>
              )
            }

            {
              message &&
              <p className="body">{message}</p>
            }
          </div>
        </div>
      </div>
    </section>
  );
}