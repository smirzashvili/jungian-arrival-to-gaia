import React from "react";
import DashboardIconImg from "../assets/dashboardIcon.png";
import { useNavigate } from "react-router-dom";

export default function DashboardIcon() {

    const navigate = useNavigate();

    return (
        <img
            className="dashboardIcon"
            src={DashboardIconImg}
            alt={"dashboard"}
            onClick={() => navigate('./dashboard')}
        />
    );
}