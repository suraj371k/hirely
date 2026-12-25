"use client";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search } from "lucide-react";
import React from "react";
import { applications } from "./mock-data";

const ApplicationsTable = () => {
  return (
    <div className="container mt-10 mx-auto">
      {/* header */}
      <div>
        {/* heading */}
        <div className="flex gap-2 items-center ">
          <h1 className="text-3xl font-semibold">Applications</h1>
          <div className="bg-gray-100 rounded-md px-2 py-1 items-center flex">
            <span>8</span>
          </div>
        </div>

        {/* filtering and search field */}
        <div className="flex mt-5 justify-between">
          {/* tabls */}
          <Tabs defaultValue="all">
            <TabsList className="space-x-2 bg-transparent">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="in-review">In review</TabsTrigger>
              <TabsTrigger value="shortlisted">Shortlisted</TabsTrigger>
              <TabsTrigger value="interview">Interview</TabsTrigger>
              <TabsTrigger value="closed">Closed</TabsTrigger>
            </TabsList>
            {/* table */}
            <TabsContent value="all">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role and company</TableHead>
                    <TableHead>Applied date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last update</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.map((application) => (
                    <TableRow>
                      <TableCell>{application.company}</TableCell>
                      <TableCell>{application.appliedDate}</TableCell>
                      <TableCell>{application.status}</TableCell>
                      <TableCell>{application.lastUpdate}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="in-review"></TabsContent>
            <TabsContent value="shortlisted">aanchal</TabsContent>
            <TabsContent value="interview">jiya</TabsContent>
            <TabsContent value="closed">closed</TabsContent>
          </Tabs>
          {/* search field */}
          <div className="flex items-center justify-center relative">
            <Search className="left-3 size-5 text-zinc-400 absolute" />
            <Input
              className="pl-4 px-12 py-2 rounded-md"
              placeholder="search role or company"
              type="text"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationsTable;
