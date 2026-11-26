import React from "react";
import DashboardIconImg from "../assets/dashboardIcon.png";
import { useNavigate } from "react-router-dom";

export default function DashboardIcon() {
    return (
        <img
            className="dashboardIcon"
            src={DashboardIconImg}
            alt={"dashboard"}
            onClick={() => window.open(
                `${window.location.origin}/dashboard`,
                '_blank',
                'noopener,noreferrer'
            )}
        />
    );
}