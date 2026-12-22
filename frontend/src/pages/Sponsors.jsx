import { useEffect, useState } from "react";
import Carousel from "../components/Carousel";
import Shell from "../components/Shell";
import axios from "axios";
import { useTheme } from "../theme";

const Sponsors = ({ user, setUser }) => {
  const [companyNames, setCompanyNames] = useState([]);
  const { theme } = useTheme();

  useEffect(() => {
    const getCompanyNames = async () => {
      try {
        const { data } = await axios.get("/api/companies/names");

        const names = data.map((company) => company.name);

        setCompanyNames(names);
      } catch (error) {
        console.error("Failed to fetch companies:", error);
      }
    };

    getCompanyNames();
  }, []);

  const marquee = (direction) => (
    <Carousel
      text={companyNames.join(" • ")}
      shape="line"
      speed={50}
      direction={direction}
      separator="•"
      fontSize={44}
      fontWeight={500}
      letterSpacing={0}
      uppercase={false}
      color="#F5F4EF"
      ribbon
      ribbonColor={theme === "dark" ? "#22594A" : "#17392F"}
      ribbonWidth={86}
      pauseOnHover={false}
    />
  );

  return (
    <Shell user={user} setUser={setUser}>
      <h1 className="max-w-[16em] text-[clamp(36px,5vw,60px)] font-normal leading-[1.05] tracking-[-0.025em]">
        These companies pay for your reading.
      </h1>
      <p className="mt-5 max-w-[34em] text-[20px] leading-[1.6] text-muted">
        When you finish a sponsor's task, they cover the price of the article.
        Here is who is behind the page.
      </p>

      <div className="mt-16">
        {companyNames.length === 0 ? (
          <p className="text-[22px] text-muted">
            No sponsors yet. Companies that create tasks will appear here.
          </p>
        ) : (
          <>
            {marquee("forward")}
            {marquee("reverse")}
          </>
        )}
      </div>
    </Shell>
  );
};

export default Sponsors;
