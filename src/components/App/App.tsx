import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  fetchNotes,
  deleteNote,
} from "../../services/noteService";

import SearchBox from "../SearchBox/SearchBox";
import NoteList from "../NoteList/NoteList";
import Pagination from "../Pagination/Pagination";
import Modal from "../Modal/Modal";
import NoteForm from "../NoteForm/NoteForm";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";

import css from "./App.module.css";

export default function App() {
  const [page, setPage] = useState(1);
  const [inputValue, setInputValue] =
    useState("");
  const [search, setSearch] =
    useState("");
  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const queryClient = useQueryClient();

  const debouncedSearch =
    useDebouncedCallback(
      (value: string) => {
        setSearch(value);
        setPage(1);
      },
      500
    );

  const handleSearch = (
    value: string
  ) => {
    setInputValue(value);
    debouncedSearch(value);
  };

  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [
      "notes",
      page,
      search,
    ],
    queryFn: () =>
      fetchNotes({
        page,
        perPage: 12,
        search,
      }),
  });

  const deleteMutation =
    useMutation({
      mutationFn: deleteNote,

      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["notes"],
        });
      },
    });

  const handleDelete = (
    id: string
  ) => {
    deleteMutation.mutate(id);
  };

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox
          value={inputValue}
          onChange={handleSearch}
        />

        <button
          className={css.button}
          onClick={() =>
            setIsModalOpen(true)
          }
        >
          Create note +
        </button>
      </header>

      {isLoading && <Loader />}

      {isError && (
        <ErrorMessage />
      )}

      {!isLoading &&
        !isError &&
        data &&
        data.notes.length >
          0 && (
          <>
            <NoteList
              notes={data.notes}
              onDelete={
                handleDelete
              }
            />

            {data.totalPages >
              1 && (
              <Pagination
                page={page}
                totalPages={
                  data.totalPages
                }
                onPageChange={
                  setPage
                }
              />
            )}
          </>
        )}

      {isModalOpen && (
        <Modal
          onClose={() =>
            setIsModalOpen(false)
          }
        >
          <NoteForm
            onClose={() =>
              setIsModalOpen(false)
            }
          />
        </Modal>
      )}
    </div>
  );
}